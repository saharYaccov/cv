"""Check the published static portfolio for common unsafe changes."""
from html.parser import HTMLParser
import hashlib
import json
import struct
from pathlib import Path
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[2]
HOSTS = {"github.com", "saharyaccov.github.io", "www.linkedin.com", "huggingface.co"}
errors = []
SECRET_PATTERNS = (
    re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----"),
    re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b"),
    re.compile(r"\bAKIA[0-9A-Z]{16}\b"),
)


class PageCheck(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.csp = False

    def fail(self, message):
        errors.append(f"{self.path}:{self.getpos()[0]}: {message}")

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta" and (attrs.get("http-equiv") or "").lower() == "content-security-policy":
            policy = attrs.get("content") or ""
            self.csp = all(part in policy for part in (
                "default-src 'self'", "script-src 'self'", "object-src 'none'",
                "base-uri 'none'", "form-action 'none'", "frame-src 'none'",
                "script-src-attr 'none'", "style-src-attr 'none'",
                "require-trusted-types-for 'script'", "trusted-types 'none'",
                "upgrade-insecure-requests"))
            if "'unsafe-eval'" in policy or "'unsafe-inline'" in policy:
                self.fail("unsafe CSP directive")
        if tag == "img":
            src = attrs.get("src") or ""
            if not src.startswith("assets/img/") or ".." in src or not (ROOT / src).is_file():
                self.fail("image must be an existing local asset")
            if "srcset" in attrs:
                self.fail("unreviewed image srcset")
        if tag in {"iframe", "object", "embed", "base", "form"}:
            self.fail(f"unexpected <{tag}>")
        if tag == "script" and not attrs.get("src") and attrs.get("type") != "application/ld+json":
            self.fail("inline executable script")
        for key, value in attrs.items():
            if key.startswith("on") or key == "style":
                self.fail(f"inline attribute {key}")
            if key not in {"href", "src", "action", "poster"} or not value:
                continue
            url = urlsplit(value.strip())
            if url.scheme and url.scheme not in {"https", "mailto", "tel"}:
                self.fail(f"disallowed URL scheme in {key}")
            if url.netloc and (url.scheme != "https" or url.hostname not in HOSTS):
                self.fail(f"unapproved external host in {key}")
            if tag == "script" and key == "src" and (url.netloc or not value.startswith("assets/js/")):
                self.fail("script must be a local asset")
        if tag == "a" and attrs.get("target") == "_blank":
            if "noopener" not in (attrs.get("rel") or "").split():
                self.fail("external tab lacks noopener")


for path in sorted(ROOT.glob("*.html")):
    parser = PageCheck(path.relative_to(ROOT))
    parser.feed(path.read_text(encoding="utf-8"))
    if not parser.csp:
        errors.append(f"{path.name}: missing required CSP")

for path in [*ROOT.glob("*.html"), *(ROOT / "assets").rglob("*")]:
    if not path.is_file():
        continue
    if path.name.startswith(".env") or path.suffix.lower() in {".pem", ".key", ".p12"}:
        errors.append(f"{path.relative_to(ROOT)}: sensitive file")
    if path.suffix.lower() not in {".html", ".js", ".css", ".svg", ".json", ".txt"}:
        continue
    content = path.read_text(encoding="utf-8")
    if any(pattern.search(content) for pattern in SECRET_PATTERNS):
        errors.append(f"{path.relative_to(ROOT)}: possible credential")
    if path.suffix.lower() == ".js" and re.search(r"\b(?:eval\s*\(|new\s+Function\s*\(|document\.write\s*\()|\.(?:innerHTML|outerHTML)\s*=|\.insertAdjacentHTML\s*\(|\b(?:setTimeout|setInterval)\s*\(\s*[\x27\x22]", content):
        errors.append(f"{path.relative_to(ROOT)}: unsafe JavaScript sink")

# Project images must match the reviewed raster assets and contain no metadata chunks.
manifest = json.loads((ROOT / ".github/security/image-hashes.json").read_text())
for name, entry in manifest.items():
    path = ROOT / name
    if not path.is_file():
        errors.append(f"{name}: missing image")
        continue
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != entry["sha256"]:
        errors.append(f"{name}: image hash mismatch")
    if data[:4] != b"RIFF" or data[8:12] != b"WEBP" or int.from_bytes(data[4:8], "little") + 8 != len(data):
        errors.append(f"{name}: invalid WebP container")
        continue
    pos = 12
    while pos + 8 <= len(data):
        kind = data[pos:pos + 4]
        size = struct.unpack_from("<I", data, pos + 4)[0]
        if kind not in {b"VP8 ", b"VP8L", b"VP8X", b"ALPH"}:
            errors.append(f"{name}: unexpected WebP chunk {kind!r}")
        pos += 8 + size + (size % 2)
    if pos != len(data):
        errors.append(f"{name}: malformed WebP chunks")

if errors:
    raise SystemExit("\n".join(errors))
print("Static site security checks passed.")
