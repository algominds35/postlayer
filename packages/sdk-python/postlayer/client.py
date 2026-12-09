"""Minimal stdlib HTTP client for PostLayer /api/v1."""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from typing import Any, MutableMapping, Optional, Sequence


class PostLayerError(RuntimeError):
    def __init__(self, message: str, *, status: int | None = None, code: str | None = None, details: Any = None):
        super().__init__(message)
        self.status = status
        self.code = code
        self.details = details


class PostLayer:
    """Thin stub. Pass a dashboard workspace API key — never Meta app secrets."""

    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: Optional[str] = None,
        *,
        timeout: float = 60.0,
    ) -> None:
        key = api_key or os.environ.get("POSTLAYER_API_KEY")
        if not key:
            raise ValueError("api_key or POSTLAYER_API_KEY is required")
        self.api_key = key
        origin = (base_url or os.environ.get("POSTLAYER_BASE_URL") or os.environ.get("NEXT_PUBLIC_APP_URL") or "http://localhost:3000").rstrip("/")
        self.base_url = origin
        self.timeout = timeout

    def _url(self, path: str) -> str:
        if not path.startswith("/"):
            path = "/" + path
        if not path.startswith("/v1"):
            path = "/v1" + path
        return f"{self.base_url}/api{path}"

    def request(
        self,
        method: str,
        path: str,
        *,
        body: Any = None,
        idempotency_key: Optional[str] = None,
    ) -> Any:
        headers: MutableMapping[str, str] = {
            "Authorization": f"Bearer {self.api_key}",
            "Accept": "application/json",
        }
        data = None
        if body is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(body).encode("utf-8")
        if idempotency_key:
            headers["Idempotency-Key"] = idempotency_key

        req = urllib.request.Request(self._url(path), data=data, headers=headers, method=method.upper())
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as res:
                raw = res.read().decode("utf-8")
                return json.loads(raw) if raw else None
        except urllib.error.HTTPError as exc:
            payload: Any
            try:
                payload = json.loads(exc.read().decode("utf-8"))
            except Exception:
                payload = None
            err = (payload or {}).get("error") if isinstance(payload, dict) else None
            raise PostLayerError(
                (err or {}).get("message") if isinstance(err, dict) else f"HTTP {exc.code}",
                status=exc.code,
                code=(err or {}).get("code") if isinstance(err, dict) else None,
                details=payload,
            ) from exc

    def health(self) -> Any:
        return self.request("GET", "/v1/health")

    def list_accounts(self) -> Any:
        return self.request("GET", "/v1/accounts")

    def create_post(
        self,
        *,
        social_account_ids: Sequence[str],
        text: Optional[str] = None,
        media_urls: Optional[Sequence[str]] = None,
        scheduled_at: Optional[str] = None,
        idempotency_key: Optional[str] = None,
    ) -> Any:
        body: dict[str, Any] = {"socialAccountIds": list(social_account_ids)}
        if text is not None:
            body["text"] = text
        if media_urls is not None:
            body["mediaUrls"] = list(media_urls)
        if scheduled_at is not None:
            body["scheduledAt"] = scheduled_at
        return self.request("POST", "/v1/posts", body=body, idempotency_key=idempotency_key)

    def get_post(self, post_id: str) -> Any:
        return self.request("GET", f"/v1/posts/{post_id}")

    def cancel_post(self, post_id: str) -> Any:
        return self.request("POST", f"/v1/posts/{post_id}/cancel")
