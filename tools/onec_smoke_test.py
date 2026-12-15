#!/usr/bin/env python3
"""Read-only smoke test for the published 1C DataAPI."""
import argparse
import base64
import json
import os
import sys
import urllib.error
import urllib.request


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default=os.getenv("ONEC_API_URL", "http://localhost/pvz/hs/api"))
    parser.add_argument("--username", default=os.getenv("ONEC_USERNAME", ""))
    parser.add_argument("--password", default=os.getenv("ONEC_PASSWORD", ""))
    args = parser.parse_args()
    token = base64.b64encode(f"{args.username}:{args.password}".encode()).decode()
    for resource in ("regions", "pvz", "schedule", "users", "operations", "data_errors"):
        request = urllib.request.Request(args.url.rstrip("/") + "/" + resource,
            headers={"Accept": "application/json", **({"Authorization": "Basic " + token} if args.username else {})})
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                rows = json.loads(response.read().decode("utf-8-sig"))
                if not isinstance(rows, list):
                    raise RuntimeError("response is not a JSON array")
                print(f"OK  /{resource:<12} HTTP {response.status}, {len(rows)} records")
        except (urllib.error.URLError, urllib.error.HTTPError, ValueError, RuntimeError) as error:
            print(f"FAIL /{resource}: {error}")
            sys.exit(1)
    print("\n1C DataAPI smoke test passed (read-only).")


if __name__ == "__main__":
    main()
