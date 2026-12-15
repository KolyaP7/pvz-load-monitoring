#!/usr/bin/env python3
"""Import the project's demo TSV dataset into the published 1C DataAPI."""
from __future__ import annotations

import argparse
import base64
import concurrent.futures
import csv
import datetime as dt
import json
import os
import sys
import threading
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEMO = ROOT / "backend" / "src" / "main" / "resources" / "demo"


def read_tsv(name: str) -> list[dict[str, str]]:
    with (DEMO / f"{name}.tsv").open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle, delimiter="\t"))


class OneC:
    def __init__(self, base: str, username: str, password: str, timeout: int = 60):
        self.base = base.rstrip("/")
        token = base64.b64encode(f"{username}:{password}".encode()).decode()
        self.headers = {"Accept": "application/json"}
        if username:
            self.headers["Authorization"] = f"Basic {token}"
        self.timeout = timeout

    def request(self, method: str, resource: str, body: dict | None = None):
        data = None if body is None else json.dumps(body, ensure_ascii=False).encode("utf-8")
        headers = dict(self.headers)
        if data is not None:
            headers["Content-Type"] = "application/json; charset=utf-8"
        req = urllib.request.Request(f"{self.base}/{resource}", data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as response:
                payload = response.read().decode("utf-8-sig")
                return response.status, (json.loads(payload) if payload else None)
        except urllib.error.HTTPError as error:
            detail = error.read().decode("utf-8", errors="replace")[:500]
            raise RuntimeError(f"{method} /{resource}: HTTP {error.code}: {detail}") from error
        except urllib.error.URLError as error:
            raise RuntimeError(f"Cannot reach 1C DataAPI ({resource}): {error.reason}") from error

    def get(self, resource: str) -> list[dict]:
        _, value = self.request("GET", resource)
        if not isinstance(value, list):
            raise RuntimeError(f"GET /{resource} must return a JSON array")
        return value

    def post(self, resource: str, row: dict):
        return self.request("POST", resource, row)[0]


def hhmmss(value: str) -> str:
    if not value:
        return value
    return value if len(value) == 8 else f"{value}:00"


def build_payloads():
    point_rows = read_tsv("PvzInformation")
    region_by_id: dict[int, str] = {}
    regions = []
    for row in point_rows:
        region_id = int(row["region_id"])
        if region_id not in region_by_id:
            region_by_id[region_id] = row["region_name"]
            regions.append({"region_id": region_id, "name": row["region_name"]})

    pvz = [{
        "pvz_id": int(row["pvz_id"]),
        "address": row["address"],
        "capacity_per_hour": int(row["capacity_per_hour"]),
        "region_id": int(row["region_id"]),
    } for row in point_rows]

    # 1C stores a weekly template. Repeated calendar dates in the Java fixtures
    # collapse to one rule per PVZ and weekday; a closed day is represented by
    # omitting that weekday's rule, as required by the 1C contract.
    candidates: dict[tuple[int, int], dict[tuple[str, str], int]] = {}
    for row in read_tsv("Schedule"):
        if row["is_closed"] == "1":
            continue
        date = dt.date.fromisoformat(row["date"])
        weekday = (date.weekday() + 1) % 7  # Sunday=0, Saturday=6
        key = (int(row["pvz_id"]), weekday)
        values = (hhmmss(row["open_time"]), hhmmss(row["close_time"]))
        candidates.setdefault(key, {})[values] = candidates.setdefault(key, {}).get(values, 0) + 1
    schedule = []
    for (pvz_id, weekday), values in sorted(candidates.items()):
        (open_time, close_time), _ = max(values.items(), key=lambda item: item[1])
        schedule.append({"pvz_id": pvz_id, "weekday": weekday,
                         "open_time": open_time, "close_time": close_time})

    user_rows = read_tsv("Users")
    users = []
    for user_id, row in enumerate(user_rows, start=1):
        assigned = [int(value) for value in row["pvz_ids"].split("|") if value]
        role_text = row["role"].strip().lower()
        role = ("analyst" if "аналитик" in role_text else
                "supervisor" if "супервайзер" in role_text else "operator")
        users.append({
            "user_id": user_id,
            "login": row["login"],
            "password_hash": row["password_hash"],
            "role": role,
            "pvz_id": assigned[0] if assigned else None,
            "region_id": int(row["region_id"]),
        })

    operations = []
    for dataset in ("Operations", "OperationsLoadExpansion"):
        for row in read_tsv(dataset):
            timestamp = dt.datetime.fromisoformat(row["timestamp"].replace("Z", "+00:00"))
            operations.append({
                "op_id": int(row["operation_id"]),
                "external_id": str(row["operation_id"]),
                "pvz_id": int(row["pvz_id"]),
                "ts": timestamp.replace(tzinfo=None).isoformat(timespec="seconds"),
                "type": row["type"].lower(),
            })

    return regions, pvz, schedule, users, operations


def import_unique(client: OneC, resource: str, rows: list[dict], key_fn, workers: int, existing=None):
    if existing is None:
        existing = client.get(resource)
    keys = {key_fn(row) for row in existing}
    pending = [row for row in rows if key_fn(row) not in keys]
    if not pending:
        print(f"/{resource}: already current ({len(existing)} records)")
        return
    print(f"/{resource}: adding {len(pending)} of {len(rows)} records...")
    failures: list[str] = []
    done = 0
    lock = threading.Lock()

    def send(row):
        return client.post(resource, row)

    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
        future_map = {pool.submit(send, row): row for row in pending}
        for future in concurrent.futures.as_completed(future_map):
            row = future_map[future]
            try:
                future.result()
            except Exception as error:  # continue and report all rejected records
                failures.append(f"{key_fn(row)}: {error}")
            with lock:
                done += 1
                if done % 250 == 0 or done == len(pending):
                    print(f"  {resource}: {done}/{len(pending)}")
    if failures:
        details = "\n".join(failures[:20])
        raise RuntimeError(f"/{resource}: {len(failures)} records failed. First errors:\n{details}")


def main():
    parser = argparse.ArgumentParser(description="Load the included demo dataset into 1C DataAPI.")
    parser.add_argument("--url", default=os.getenv("ONEC_API_URL", "http://localhost/pvz/hs/api"))
    parser.add_argument("--username", default=os.getenv("ONEC_USERNAME", ""))
    parser.add_argument("--password", default=os.getenv("ONEC_PASSWORD", ""))
    parser.add_argument("--workers", type=int, default=1, help="Concurrent POST requests (default: 1).")
    parser.add_argument("--max-operations", type=int, default=1800,
                        help="Evenly sample operations (1C educational limit). 0 = all.")
    parser.add_argument("--skip-operations", action="store_true", help="Import reference data and users only.")
    args = parser.parse_args()
    if not 1 <= args.workers <= 8:
        parser.error("--workers must be between 1 and 8.")

    client = OneC(args.url, args.username, args.password)
    # Verify credentials and publication before starting writes.
    existing = {resource: client.get(resource)
                for resource in ("regions", "pvz", "schedule", "users", "operations", "data_errors")}
    regions, pvz, schedule, users, operations = build_payloads()
    total = len(operations)
    if 0 < args.max_operations < total:
        operations = [operations[i * total // args.max_operations] for i in range(args.max_operations)]
        print(f"Using {len(operations)} of {total} demo operations.")
    import_unique(client, "regions", regions, lambda x: int(x["region_id"]), args.workers, existing["regions"])
    import_unique(client, "pvz", pvz, lambda x: int(x["pvz_id"]), args.workers, existing["pvz"])
    import_unique(client, "schedule", schedule,
                  lambda x: (int(x["pvz_id"]), int(x["weekday"])), args.workers, existing["schedule"])
    import_unique(client, "users", users,
                  lambda x: x.get("login", str(x["user_id"])), args.workers, existing["users"])
    if not args.skip_operations:
        import_unique(client, "operations", operations,
                      lambda x: str(x.get("external_id") or x["op_id"]), args.workers, existing["operations"])
    print("\nDemo data import finished.")
    print("Note: the 1C API has no notifications collection; notifications are generated by the Java service.")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"ERROR: {error}", file=sys.stderr)
        sys.exit(1)
