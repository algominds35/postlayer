# postlayer (Python stub)

Thin stdlib client for PostLayer `/api/v1`. Auth uses a **workspace API key** (`POSTLAYER_API_KEY`).

> **Status:** stub / architecture prep. `pyproject.toml` is publishable-shaped but the package is not on PyPI yet.

## Install (editable local)

```bash
pip install -e ./packages/sdk-python
```

## Usage

```python
import os
from postlayer import PostLayer

pl = PostLayer(
    api_key=os.environ["POSTLAYER_API_KEY"],
    base_url=os.environ.get("POSTLAYER_BASE_URL", "http://localhost:3000"),
)

accounts = pl.list_accounts()["accounts"]
pl.create_post(
    social_account_ids=[accounts[0]["id"]],
    text="Hello from the Python stub",
    media_urls=["https://example.com/photo.jpg"],
    idempotency_key="demo-1",
)
```

## Notes

- Connect Instagram/Facebook in the dashboard (Meta OAuth) before publishing
- Errors raise `PostLayerError` with `status` / `code` — never invent success
- See also `packages/sdk-js` and `packages/mcp-server`
