#!/usr/bin/env python3
"""Upload the local Amoot SEO audit ZIP to a new isolated GitHub branch."""
import base64
import datetime
import getpass
import json
import os
import sys
import urllib.error
import urllib.request

OWNER = "saeed860"
REPO = "Amoot-Machine"
LOCAL_ZIP = sys.argv[1] if len(sys.argv) > 1 else "/tmp/amoot-seo-audit.zip"
DEST = "research/seo-audit/dec-03-2026/amoot-seo-audit.zip"
API = f"https://api.github.com/repos/{OWNER}/{REPO}"

if not os.path.isfile(LOCAL_ZIP):
    sys.exit(f"FAIL: فایل پیدا نشد: {LOCAL_ZIP}")

size = os.path.getsize(LOCAL_ZIP)
if size == 0:
    sys.exit("FAIL: فایل ZIP خالی است.")

token = getpass.getpass("GitHub Fine-grained token (input hidden): ").strip()
if not token:
    sys.exit("FAIL: توکن وارد نشد.")

def request(path, method="GET", payload=None):
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(
        API + path,
        data=data,
        method=method,
        headers={
            "Authorization": "Bearer " + token,
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "Content-Type": "application/json",
            "User-Agent": "Amoot-SEO-Audit-Uploader"
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=180) as response:
            raw = response.read()
            return json.loads(raw.decode("utf-8")) if raw else {}
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", "replace")
        print(f"GitHub API ERROR {error.code}: {detail[:1200]}")
        raise

print(f"ZIP: {LOCAL_ZIP}")
print(f"SIZE: {size:,} bytes")
print("1/3 Reading main branch...")
main = request("/branches/main")
base_sha = main["commit"]["sha"]

stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%d-%H%M%S")
branch = "seo/audit-data-dec-03-" + stamp

print("2/3 Creating isolated branch:", branch)
request("/git/refs", "POST", {"ref": "refs/heads/" + branch, "sha": base_sha})

print("3/3 Uploading archive...")
with open(LOCAL_ZIP, "rb") as source:
    encoded = base64.b64encode(source.read()).decode("ascii")

result = request("/contents/" + DEST, "PUT", {
    "message": "Add Dec 3 2026 SEO audit archive",
    "branch": branch,
    "content": encoded,
})

print("\nUPLOAD SUCCESS")
print("BRANCH:", branch)
print("COMMIT:", result["commit"]["sha"])
print("FILE:", f"https://github.com/{OWNER}/{REPO}/blob/{branch}/{DEST}")
