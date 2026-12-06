"""Dev helper: create (or reuse) a Clerk test user and print a short-lived session token.
Usage: python scripts/clerk_test_token.py [email]   (never prints the secret key)"""
import json
import os
import sys
import urllib.error
import urllib.request

from dotenv import load_dotenv

load_dotenv("/app/backend/.env")
SK = os.environ["CLERK_SECRET_KEY"]


def bapi(path, body=None, method="POST"):
    req = urllib.request.Request(
        "https://api.clerk.com/v1" + path,
        data=json.dumps(body).encode() if body is not None else None, method=method,
        headers={"Authorization": "Bearer " + SK, "Content-Type": "application/json", "User-Agent": "emergent-test"})
    return json.load(urllib.request.urlopen(req))


email = sys.argv[1] if len(sys.argv) > 1 else "student+clerk_test@example.com"
found = bapi("/users?email_address=" + urllib.request.quote(email), method="GET")
user = found[0] if found else bapi("/users", {"email_address": [email], "first_name": "Test", "last_name": "Student",
                                              "password": "Test-pass-12345!", "skip_password_checks": True})
mode = sys.argv[2] if len(sys.argv) > 2 else "token"
if mode == "ticket":
    print(bapi("/sign_in_tokens", {"user_id": user["id"], "expires_in_seconds": 600})["token"])
else:
    session = bapi("/sessions", {"user_id": user["id"]})
    print(bapi(f"/sessions/{session['id']}/tokens", {"expires_in_seconds": 3600})["jwt"])
