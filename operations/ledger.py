"""Local prototype journal. No money movement or external services."""
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import re
import sqlite3
from contextlib import closing
import time
from uuid import uuid4


# This JSON literal also ships in each offline HTML file.
source = (Path(__file__).resolve().parents[1] / "chip-ledger.js").read_text()
FIXTURES, _ = json.JSONDecoder().raw_decode(source.split("const fixtures = ", 1)[1])
PEOPLE = {pid: name for pid, name, _ in FIXTURES["players"]}
HKT = timezone(timedelta(hours=8))


class Conflict(ValueError):
    pass


def iso(ms):
    return datetime.fromtimestamp(ms / 1000, timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def opening():
    started = time.time_ns() // 1_000_000
    events = []
    for ago, kind, sender, receiver, amount, index, actor in FIXTURES["opening"]:
        at = started - ago * 60_000
        day = datetime.fromtimestamp(at / 1000 - 60, HKT).strftime("%Y%m%d")
        events.append(dict(type=kind, id=f"TX-{len(events)+1:06}", at=iso(at), amount=amount,
                           actor=actor, orderId=f"CH-{day}-{index:03}" if index else "",
                           **{"from": sender, "to": receiver}))
    return {"epoch": uuid4().hex, "started": started, "events": events}


def transfer(state, command, player):
    kind = command.get("type")
    if command.get("epoch") != state["epoch"]:
        raise Conflict("stale")
    events = state["events"]
    sender, receiver = command.get("from"), command.get("to")
    request_id, amount = command.get("requestId"), command.get("amount")
    if not isinstance(request_id, str) or not re.fullmatch(r"[a-zA-Z0-9-]{8,80}", request_id):
        raise ValueError
    if type(amount) is not int or not 0 < amount <= 2**53 - 1 or not isinstance(receiver, str):
        raise ValueError
    if player and (kind != "send" or player != sender):
        raise ValueError
    balance = 0
    for entry in events:
        if entry.get("requestId") == request_id:
            if any(command.get(key) != entry.get(key) for key in ("from", "to", "type", "amount", "orderId")):
                raise Conflict("duplicate")
            return
        if entry["type"] == "cancel":
            continue
        if entry["from"] == sender:
            balance -= entry["amount"]
        if entry["to"] == sender:
            balance += entry["amount"]

    record = dict(type=kind, id=f"TX-{len(events)+1:06}", amount=amount, requestId=request_id,
                  at=iso(time.time_ns() // 1_000_000), **{"from": sender, "to": receiver})
    if kind == "send":
        if not player or sender not in PEOPLE or sender == receiver or receiver not in PEOPLE:
            raise ValueError
        record.update(actor=PEOPLE[sender], orderId="")
    elif kind in ("buy", "cancel") and not player and sender == "studio":
        order_id, actor = command.get("orderId"), command.get("actor")
        if not isinstance(order_id, str) or not re.fullmatch(r"CH-\d{8}-[a-zA-Z0-9-]{3,40}", order_id):
            raise ValueError
        if any(item["orderId"] == order_id for item in events):
            raise Conflict("duplicate")
        order = command.get("order")
        if (not isinstance(order, dict) or order.get("clubId") != "studio" or order.get("id") != order_id
                or order.get("playerId") != receiver or str(order.get("chips")) != str(amount)
                or not isinstance(order.get("amount"), str) or not order["amount"].isdigit()
                or not isinstance(order.get("currency"), str) or not re.fullmatch(r"[A-Z]{3}", order["currency"])
                or not isinstance(actor, str) or not actor.strip() or len(actor) > 150):
            raise ValueError
        if kind == "buy" and receiver not in PEOPLE:
            raise ValueError
        name = PEOPLE.get(receiver, order.get("playerName"))
        if not isinstance(name, str) or not 1 <= len(name) <= 150:
            raise ValueError
        if not isinstance(order.get("history"), list) or not order["history"] or not isinstance(order["history"][0], dict):
            raise ValueError
        if not isinstance(order.get("at"), str):
            raise ValueError
        datetime.fromisoformat(order["at"])
        record.update(orderId=order_id, actor=actor, playerName=name, order=order,
                      role="manager" if command.get("role") == "manager" else "staff")
    else:
        raise ValueError
    if kind != "cancel" and amount > balance:
        raise Conflict("funds")
    if kind != "cancel" and balance != command.get("before"):
        raise Conflict("stale")
    events.append(record)


def snapshot(state, player, since):
    if player:
        # A player only receives their own movements, never staff notes or other orders.
        events = [{k: v for k, v in event.items() if k != "order"}
                  for event in state["events"]
                  if player in (event["from"], event["to"]) and event["type"] != "cancel"]
        state = dict(state, events=events)
    if since == state["epoch"] + ":" + str(len(state["events"])):
        return {"unchanged": True}
    return state


class Ledger:
    """Serialize paired transfers and order settlement across preview clients."""
    def __init__(self, path):
        self.path = path
        with closing(sqlite3.connect(path)) as conn, conn:
            conn.execute("CREATE TABLE IF NOT EXISTS journal (club TEXT PRIMARY KEY, state TEXT NOT NULL)")
            conn.execute("INSERT OR IGNORE INTO journal VALUES ('studio', ?)", (json.dumps(opening()),))

    def request(self, player="", since="", command=None):
        if player and player not in PEOPLE:
            raise ValueError
        conn = sqlite3.connect(self.path, timeout=5)
        try:
            with conn:
                conn.execute("BEGIN IMMEDIATE" if command is not None else "BEGIN")
                state = json.loads(conn.execute("SELECT state FROM journal WHERE club='studio'").fetchone()[0])
                if command is not None:
                    if not isinstance(command, dict):
                        raise ValueError
                    if command.get("type") == "reset" and not player:
                        if command.get("epoch") != state["epoch"]:
                            raise Conflict("stale")
                        state = opening()
                    else:
                        transfer(state, command, player)
                    conn.execute("UPDATE journal SET state=? WHERE club='studio'", (json.dumps(state),))
                    since = ""
                return snapshot(state, player, since)
        finally:
            conn.close()
