"""Serving the built frontend: landing vs app at /, public SEO pages, robots / sitemap, real 404s."""

from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app import web as app_web
from app.core.config import get_settings
from app.web import mount_frontend


@pytest.fixture
def web(tmp_path: Path, app_client: TestClient) -> TestClient:  # noqa: ARG001 - creates the test DB
    files = {
        "index.html": "APP",
        "sw.js": "SW",
        "assets/app-1.js": "JS",
        "site/index.html": "LANDING",
        "site/old/index.html": "STALE",
        "site/robots.txt": "User-agent: *",
        "site/sitemap.xml": "<urlset/>",
    }
    for rel, text in files.items():
        (tmp_path / rel).parent.mkdir(parents=True, exist_ok=True)
        (tmp_path / rel).write_text(text)
    app = FastAPI()
    mount_frontend(app, tmp_path)
    return TestClient(app, follow_redirects=False)


def test_home_is_landing_for_visitors_and_app_when_signed_in(web: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    landing = web.get("/")
    assert landing.status_code == 200 and landing.text == "LANDING" and landing.headers["cache-control"] == "no-cache"
    web.cookies.set(get_settings().session_cookie, "expired-or-forged")
    assert web.get("/").text == "LANDING"  # a cookie alone is not enough

    async def valid(_request: object) -> bool:
        return True

    monkeypatch.setattr(app_web, "signed_in", valid)
    assert web.get("/").text == "APP"


def test_robots_sitemap_and_no_other_public_pages(web: TestClient, tmp_path: Path) -> None:
    assert web.get("/robots.txt").text.startswith("User-agent")
    sitemap = web.get("/sitemap.xml")
    assert sitemap.text == "<urlset/>" and sitemap.headers["content-type"].startswith("application/xml")
    assert web.get("/site/index.html").status_code == 404  # no duplicate URL for the built files
    assert web.get("/old/").status_code == 404  # only the landing page is public
    (tmp_path.parent / "secret.txt").write_text("SECRET")
    assert "SECRET" not in web.get("/..%2Fsecret.txt").text  # no path escapes the build directory
    (tmp_path / "manifest.webmanifest").write_text("{}")  # a rebuild is picked up without a restart
    assert web.get("/manifest.webmanifest").status_code == 200


def test_app_routes_and_real_404(web: TestClient) -> None:
    for path in ("/login", "/register", "/grammar/lessons/3", "/writing/sentences/1"):
        r = web.get(path)
        assert r.status_code == 200 and r.text == "APP", path
    missing = web.get("/khong-ton-tai")
    assert missing.status_code == 404 and missing.text == "APP"  # the app draws its "not found" page
    assert web.get("/api/nothing").status_code == 404
    assert web.get("/sw.js").headers["cache-control"] == "no-cache"
    head = web.head("/")  # crawlers and SEO checkers send HEAD
    assert head.status_code == 200 and head.content == b"" and head.headers["content-type"].startswith("text/html")
    assert web.head("/khong-ton-tai").status_code == 404
