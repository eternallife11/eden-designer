import json, subprocess, sys, urllib.request
import pymupdf

API = sys.argv[1]
OUT = sys.argv[2]


def req(method, path, body=None):
    r = urllib.request.Request("http://localhost:8001/api" + path, method=method,
                               data=json.dumps(body).encode() if body is not None else None,
                               headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"})
    return json.load(urllib.request.urlopen(r))


projects = req("GET", "/projects")
picks = {}
for p in projects:
    st = p.get("state") or {}
    if st.get("demoId") == "syntropic_eden_500":
        picks["eden500"] = p
    elif p["name"].startswith("Quinta da Ansi") and any(f["type"] == "waterConcept" for f in st.get("canvas", {}).get("features", [])):
        picks["quinta"] = p

for key, p in picks.items():
    st = p["state"]
    feats = st["canvas"]["features"]
    # simulate an edit: move the first plant/tree 40 px right, then save and reload from API
    for f in feats:
        if f["type"] in ("plant", "tree"):
            f["cx"] += 40
            moved = f["id"]
            break
    req("PUT", f"/projects/{p['id']}", {"state": st})
    again = req("GET", f"/projects/{p['id']}")
    mf = next(f for f in again["state"]["canvas"]["features"] if f["id"] == moved)
    print(key, p["id"], "moved", moved, "cx now", mf["cx"])
    pdf = f"{OUT}/sample-plan-{key}.pdf"
    subprocess.run(["chromium", "--headless", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer",
                    "--virtual-time-budget=15000", f"--print-to-pdf={pdf}",
                    f"{API}/project/{p['id']}/summary"], check=True, capture_output=True)
    doc = pymupdf.open(pdf)
    print(key, "pages", doc.page_count)
    for i, page in enumerate(doc):
        page.get_pixmap(dpi=60).save(f"{OUT}/{key}-p{i + 1}.png")
