import base64
import logging
from typing import Optional, List, Dict, Any, Tuple
import httpx

from app.config import settings

logger = logging.getLogger("gitguard.github")


class GitHubClient:
    """
    Asynchronous GitHub REST API client with pagination, rate-limit awareness,
    and safe fallback handling.
    """

    def __init__(self, token: Optional[str] = None):
        self.token = token or settings.GITHUB_TOKEN
        self.headers = {
            "Accept": "application/vnd.github.v3+json",
            "User-Agent": "GitGuard-Buildathon-Checker/1.0",
        }
        if self.token:
            self.headers["Authorization"] = f"Bearer {self.token}"

        self.last_rate_limit: Dict[str, Any] = {
            "limit": 60 if not self.token else 5000,
            "remaining": 60 if not self.token else 5000,
            "reset": 0,
        }

    def _update_rate_limit(self, response: httpx.Response):
        """Extract GitHub rate limit headers from response."""
        limit = response.headers.get("x-ratelimit-limit")
        remaining = response.headers.get("x-ratelimit-remaining")
        reset = response.headers.get("x-ratelimit-reset")
        if limit is not None:
            self.last_rate_limit["limit"] = int(limit)
        if remaining is not None:
            self.last_rate_limit["remaining"] = int(remaining)
        if reset is not None:
            self.last_rate_limit["reset"] = int(reset)

    async def validate_user(self, username: str) -> Tuple[bool, Optional[Dict[str, Any]], Optional[str]]:
        """
        Check if a GitHub username exists and fetch basic profile metadata.
        Returns: (exists, profile_dict, error_message)
        """
        url = f"{settings.GITHUB_API_BASE}/users/{username}"
        async with httpx.AsyncClient(timeout=10.0) as client:
            try:
                resp = await client.get(url, headers=self.headers)
                self._update_rate_limit(resp)

                if resp.status_code == 200:
                    data = resp.json()
                    return True, {
                        "username": data.get("login"),
                        "name": data.get("name"),
                        "avatar_url": data.get("avatar_url"),
                        "bio": data.get("bio"),
                        "public_repos_count": data.get("public_repos", 0),
                        "html_url": data.get("html_url"),
                        "company": data.get("company"),
                        "location": data.get("location"),
                        "created_at": data.get("created_at"),
                    }, None
                elif resp.status_code == 404:
                    return False, None, f"GitHub user '{username}' was not found."
                elif resp.status_code == 403:
                    remaining = self.last_rate_limit.get("remaining", 0)
                    if remaining == 0:
                        return False, None, "GitHub API rate limit exceeded. Please provide a GitHub token or try Demo Mode."
                    return False, None, "Access forbidden by GitHub API."
                else:
                    return False, None, f"GitHub API responded with status {resp.status_code}."
            except Exception as e:
                logger.error(f"Error validating user '{username}': {e}")
                return False, None, f"Network error contacting GitHub API: {str(e)}"

    async def fetch_user_repositories(
        self, username: str, max_repos: int = 50
    ) -> List[Dict[str, Any]]:
        """
        Fetch public repositories for user with pagination support.
        """
        repos: List[Dict[str, Any]] = []
        page = 1
        per_page = min(max_repos, 100)

        async with httpx.AsyncClient(timeout=15.0) as client:
            while len(repos) < max_repos:
                url = (
                    f"{settings.GITHUB_API_BASE}/users/{username}/repos"
                    f"?per_page={per_page}&page={page}&sort=pushed&direction=desc"
                )
                try:
                    resp = await client.get(url, headers=self.headers)
                    self._update_rate_limit(resp)

                    if resp.status_code != 200:
                        logger.warning(f"Failed to fetch repos page {page} for {username}: status {resp.status_code}")
                        break

                    data = resp.json()
                    if not data or not isinstance(data, list):
                        break

                    for r in data:
                        # Extract clean repository metadata
                        repos.append({
                            "name": r.get("name", ""),
                            "full_name": r.get("full_name", ""),
                            "html_url": r.get("html_url", ""),
                            "description": r.get("description") or "",
                            "created_at": r.get("created_at", ""),
                            "updated_at": r.get("updated_at", ""),
                            "pushed_at": r.get("pushed_at", ""),
                            "stars_count": r.get("stargazers_count", 0),
                            "forks_count": r.get("forks_count", 0),
                            "primary_language": r.get("language") or "Unknown",
                            "default_branch": r.get("default_branch", "main"),
                            "topics": r.get("topics", []),
                            "is_fork": r.get("fork", False),
                        })

                        if len(repos) >= max_repos:
                            break

                    if len(data) < per_page:
                        break  # Reached last page
                    page += 1

                except Exception as e:
                    logger.error(f"Exception fetching repos for {username}: {e}")
                    break

        return repos

    async def fetch_repo_readme(self, owner: str, repo: str) -> Optional[str]:
        """
        Fetch and base64 decode repository README.md if available.
        """
        url = f"{settings.GITHUB_API_BASE}/repos/{owner}/{repo}/readme"
        async with httpx.AsyncClient(timeout=8.0) as client:
            try:
                resp = await client.get(url, headers=self.headers)
                self._update_rate_limit(resp)

                if resp.status_code == 200:
                    data = resp.json()
                    content_b64 = data.get("content", "")
                    encoding = data.get("encoding", "base64")
                    if encoding == "base64" and content_b64:
                        decoded = base64.b64decode(content_b64).decode("utf-8", errors="replace")
                        # Truncate overly large READMEs to 12,000 chars for processing efficiency
                        return decoded[:12000]
                return None
            except Exception as e:
                logger.debug(f"No README found or error for {owner}/{repo}: {e}")
                return None

    async def fetch_repo_languages(self, owner: str, repo: str) -> Dict[str, int]:
        """Fetch language byte breakdown for repository."""
        url = f"{settings.GITHUB_API_BASE}/repos/{owner}/{repo}/languages"
        async with httpx.AsyncClient(timeout=8.0) as client:
            try:
                resp = await client.get(url, headers=self.headers)
                self._update_rate_limit(resp)
                if resp.status_code == 200:
                    return resp.json()
                return {}
            except Exception:
                return {}

    async def fetch_repo_tree_sample(
        self, owner: str, repo: str, default_branch: str = "main"
    ) -> List[str]:
        """
        Fetch file tree sample for structural analysis.
        """
        url = f"{settings.GITHUB_API_BASE}/repos/{owner}/{repo}/git/trees/{default_branch}?recursive=1"
        async with httpx.AsyncClient(timeout=10.0) as client:
            try:
                resp = await client.get(url, headers=self.headers)
                self._update_rate_limit(resp)
                if resp.status_code == 200:
                    tree_data = resp.json().get("tree", [])
                    files = [
                        item["path"]
                        for item in tree_data
                        if item.get("type") == "blob"
                        and not any(ignored in item.get("path", "") for ignored in [
                            "node_modules", ".git/", "dist/", "build/", "vendor/", "__pycache__"
                        ])
                    ]
                    return files[:60]  # Sample first 60 relevant files
                return []
            except Exception:
                return []
