"""Browser fetcher — fetches and extracts text content from URLs using Playwright.

Handles JS-rendered pages (LinkedIn, GitHub, portfolios, etc.).
Returns structured text content suitable for the ingestion agent.
"""

from __future__ import annotations
import asyncio
import logging
from dataclasses import dataclass
from typing import Any

logger = logging.getLogger(__name__)


@dataclass
class FetchResult:
    url: str
    title: str
    text: str
    metadata: dict[str, str]
    links: list[str]
    success: bool
    error: str | None = None


async def fetch_url(url: str, wait_seconds: float = 3.0) -> FetchResult:
    """Fetch a URL with a headless browser and extract main content."""
    try:
        from playwright.async_api import async_playwright
    except ImportError:
        # Fallback to httpx + basic HTML parsing
        return await _fetch_with_httpx(url)

    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            page = await browser.new_page(
                user_agent=(
                    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36"
                )
            )

            response = await page.goto(url, wait_until="domcontentloaded", timeout=30000)

            # Wait for dynamic content to render
            await asyncio.sleep(wait_seconds)

            # Extract title
            title = await page.title()

            # Extract metadata
            metadata = {}
            for selector, key in [
                ('meta[name="description"]', "description"),
                ('meta[name="author"]', "author"),
                ('meta[property="og:title"]', "og_title"),
                ('meta[property="og:description"]', "og_description"),
                ('meta[name="keywords"]', "keywords"),
            ]:
                el = await page.query_selector(selector)
                if el:
                    content = await el.get_attribute("content")
                    if content:
                        metadata[key] = content

            # Extract main text content
            # Try common content selectors, fall back to body
            text = ""
            for selector in [
                "main", "article", '[role="main"]',
                ".profile-detail", ".about-section",
                "#content", ".content", ".post-body",
            ]:
                el = await page.query_selector(selector)
                if el:
                    text = await el.inner_text()
                    if len(text) > 200:
                        break

            if not text or len(text) < 100:
                # Fall back to body
                body = await page.query_selector("body")
                if body:
                    text = await body.inner_text()

            # Extract relevant links
            links = []
            link_elements = await page.query_selector_all("a[href]")
            for link_el in link_elements[:50]:
                href = await link_el.get_attribute("href")
                if href and (href.startswith("http") or href.startswith("/")):
                    link_text = await link_el.inner_text()
                    links.append(f"{link_text.strip()[:80]}: {href}")

            await browser.close()

            return FetchResult(
                url=url,
                title=title,
                text=text[:15000],  # Cap at 15K chars
                metadata=metadata,
                links=links[:30],
                success=True,
            )

    except Exception as e:
        logger.error(f"Playwright fetch failed for {url}: {e}")
        return await _fetch_with_httpx(url)


async def _fetch_with_httpx(url: str) -> FetchResult:
    """Fallback fetcher using httpx + basic HTML parsing."""
    import httpx
    try:
        from bs4 import BeautifulSoup
    except ImportError:
        return FetchResult(url=url, title="", text="", metadata={}, links=[], success=False, error="No HTML parser available")

    try:
        async with httpx.AsyncClient(
            follow_redirects=True,
            timeout=30.0,
            headers={"User-Agent": "Mozilla/5.0 (compatible; CV-Builder/1.0)"},
        ) as client:
            response = await client.get(url)
            response.raise_for_status()

        soup = BeautifulSoup(response.text, "lxml")

        # Remove scripts, styles, nav, footer
        for tag in soup(["script", "style", "nav", "footer", "header", "aside"]):
            tag.decompose()

        title = soup.title.string if soup.title else ""
        text = soup.get_text(separator="\n", strip=True)

        metadata = {}
        for meta in soup.find_all("meta"):
            name = meta.get("name") or meta.get("property", "")
            content = meta.get("content", "")
            if name and content:
                metadata[name] = content

        links = []
        for a in soup.find_all("a", href=True)[:30]:
            links.append(f"{a.get_text(strip=True)[:80]}: {a['href']}")

        return FetchResult(
            url=url,
            title=title,
            text=text[:15000],
            metadata=metadata,
            links=links,
            success=True,
        )

    except Exception as e:
        logger.error(f"httpx fetch failed for {url}: {e}")
        return FetchResult(
            url=url, title="", text="", metadata={}, links=[],
            success=False, error=str(e),
        )


def format_fetch_result(result: FetchResult) -> str:
    """Format a FetchResult into a readable string for the LLM."""
    if not result.success:
        return f"Failed to fetch {result.url}: {result.error}"

    parts = [f"## Fetched from: {result.url}"]
    parts.append(f"### Title: {result.title}")

    if result.metadata:
        parts.append("### Metadata:")
        for k, v in result.metadata.items():
            parts.append(f"- {k}: {v}")

    parts.append("### Content:")
    parts.append(result.text)

    if result.links:
        parts.append(f"### Links found ({len(result.links)}):")
        for link in result.links[:10]:
            parts.append(f"- {link}")

    return "\n".join(parts)
