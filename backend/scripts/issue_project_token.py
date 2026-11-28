"""Owner-only: issue a new edit token for an existing project (for example, projects saved before tokens existed).

Run on the machine that hosts the database. The token is written to a new file readable only by you;
it is never printed. Issuing a token replaces any previous token for that project.

    MONGO_URL=... DB_NAME=... python backend/scripts/issue_project_token.py PROJECT_ID /path/to/new-token-file
"""
import hashlib
import os
import secrets
import sys

from pymongo import MongoClient


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__)
        return 2
    project_id, out_path = sys.argv[1], sys.argv[2]
    if os.path.exists(out_path):
        print(f"Refusing to overwrite existing file: {out_path}")
        return 1
    db = MongoClient(os.environ["MONGO_URL"], serverSelectionTimeoutMS=5000)[os.environ["DB_NAME"]]
    doc = db.projects.find_one({"id": project_id}, {"_id": 0, "id": 1, "state": 1})
    if not doc:
        print("Project not found.")
        return 1
    token = secrets.token_urlsafe(32)
    meta = {k: 1 for k in (doc.get("state") or {}).keys()}
    db.projects.update_one(
        {"id": project_id},
        {"$set": {"token_hash": hashlib.sha256(token.encode()).hexdigest()}, "$max": {"revision": 1}},
    )
    db.projects.update_one({"id": project_id, "state_meta": {"$exists": False}}, {"$set": {"state_meta": meta}})
    fd = os.open(out_path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, "w") as fh:
        fh.write(f"project_id={project_id}\nedit_token={token}\n")
    print(f"Token written to {out_path} (owner-only file). Open the project with the private link format described in docs/31.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
