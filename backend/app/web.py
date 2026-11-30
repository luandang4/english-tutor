"""Serving the built frontend: the React app, the prerendered landing page, robots.txt and sitemap.xml.

dist/            the app (index.html + assets, service worker, manifest, icons)
dist/site/       landing page from frontend/scripts/prerender.mjs (index.html), robots.txt, sitemap.xml
                 (only the landing page is public; lesson content stays behind sign-in)

`/` is the landing page for visitors and the app for signed-in users (a valid session, not just a cookie, so an
expired session never loops between the app and the login page). App routes get
the app shell (noindex); any other unknown path gets the app shell with a real 404 status.
"""

import logging
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles

from app.core.config import get_settings
from app.db.session import SessionLocal
from app.services import auth

log = logging.getLogger(__name__)

# Revalidate on every load so a new deploy reaches browsers and installed apps; hashed /assets stay cached.
NO_CACHE = {"Cache-Control": "no-cache"}
REVALIDATE = frozenset({"sw.js", "manifest.webmanifest", "robots.txt", "sitemap.xml"})
MEDIA_TYPES = {".webmanifest": "application/manifest+json", ".xml": "application/xml"}
SITE_FILES = frozenset({"robots.txt", "sitemap.xml"})
# First path segment of the React routes (frontend/src/router.tsx).
APP_SECTIONS = frozenset(
    {"login", "register", "conversation", "vocabulary", "grammar", "writing", "review", "account", "admin"}
)


def _file(path: Path, status: int = 200) -> FileResponse:
    headers = NO_CACHE if path.name in REVALIDATE or path.suffix == ".html" else None
    return FileResponse(path, status_code=status, media_type=MEDIA_TYPES.get(path.suffix), headers=headers)


async def signed_in(request: Request) -> bool:
    token = request.cookies.get(get_settings().session_cookie)
    if not token:
        return False
    async with SessionLocal() as session:
        return await auth.user_for_token(session, token) is not None


def _existing(root: Path, rel: str) -> Path | None:
    """A built file under `root`, looked up per request (a rebuild must not need a restart); no path escapes."""
    path = (root / rel).resolve()
    return path if path.is_file() and path.is_relative_to(root) else None


def mount_frontend(app: FastAPI, dist: Path) -> None:
    index = dist / "index.html"
    if not index.exists():
        log.warning("Frontend build not found at %s — run `npm run build` in frontend/ (or use Vite dev)", dist)
        return
    root = dist.resolve()
    if (dist / "assets").exists():
        app.mount("/assets", StaticFiles(directory=dist / "assets"), name="assets")

    @app.api_route("/{path:path}", methods=["GET", "HEAD"], include_in_schema=False)  # HEAD: crawlers, SEO checkers
    async def frontend(path: str, request: Request) -> Response:
        if path.startswith(("api/", "ws/")):
            raise HTTPException(404)
        if path in SITE_FILES and (file := _existing(root, f"site/{path}")):
            return _file(file)
        if path and not path.startswith("site/") and (file := _existing(root, path)):
            return _file(file)
        if not path:  # home: the app for a signed-in user, the landing page for everyone else
            landing = _existing(root, "site/index.html")
            return _file(index if landing is None or await signed_in(request) else landing)
        status = 200 if path.split("/", 1)[0] in APP_SECTIONS else 404
        return _file(index, status)
