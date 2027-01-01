#!/usr/bin/env python3
"""Adds /js/tth-source.js (visitor and buyer source tracking) to every built page.

Run on the assembled site folder: python3 scripts/add-source-tag.py _site
The tag goes first in the page, so the source is noted before any redirect script runs.
Folders that are not TETTESTHUB pages are left alone.
"""
import os
import re
import sys

TAG = '<script src="/js/tth-source.js"></script>'
SKIP = {"invite", "wish-3d", "bulbul-bhatia", "bbc-english", "rain-alert", "ludo-3d", "mukesh-dahiya", "_next"}
SKIP_FILES = {"saanp-seedhi-multiplayer.html"}
# in order of preference: after <meta charset>, else right after <head>
PLACES = (re.compile(r"<meta\s+charset=[^>]*>", re.I), re.compile(r"<head(\s[^>]*)?>", re.I))


def main(site: str) -> None:
    added = missed = 0
    for root, dirs, files in os.walk(site):
        if os.path.samefile(root, site):
            dirs[:] = [d for d in dirs if d not in SKIP]
        else:
            dirs[:] = [d for d in dirs if d != "_next"]
        for name in files:
            if not name.endswith(".html") or name in SKIP_FILES:
                continue
            path = os.path.join(root, name)
            with open(path, "rb") as fh:
                html = fh.read().decode("utf-8", "surrogateescape")
            if "/js/tth-source.js" in html:
                continue
            match = next((m for m in (p.search(html) for p in PLACES) if m), None)
            if not match:
                missed += 1
                continue
            html = html[: match.end()] + TAG + html[match.end():]
            with open(path, "wb") as fh:
                fh.write(html.encode("utf-8", "surrogateescape"))
            added += 1
    print(f"source tag added to {added} pages ({missed} without a <head> skipped)")
    if added == 0:
        sys.exit("no page got the source tag")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "_site")
