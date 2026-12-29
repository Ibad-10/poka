"""Security checks: python test_security.py. Uses a temporary database and a fake board, camera and OCR."""
import importlib.util, os, shutil, sys, tempfile, types
from pathlib import Path
from unittest.mock import MagicMock

tmp = Path(tempfile.mkdtemp()); shutil.copy(Path(__file__).parent / "server.py", tmp)
cv2 = MagicMock(); cv2.VideoCapture.return_value.read.return_value = (False, None)
serial = types.ModuleType("serial"); serial.__path__ = []; serial.Serial = MagicMock(side_effect=OSError("no board"))
serial.tools = types.ModuleType("serial.tools"); serial.tools.__path__ = []
serial.tools.list_ports = types.ModuleType("serial.tools.list_ports"); serial.tools.list_ports.comports = lambda: []
sys.modules.update({"cv2": cv2, "serial": serial, "serial.tools": serial.tools, "serial.tools.list_ports": serial.tools.list_ports,
                    "rapidocr_onnxruntime": MagicMock()})
for k in ("BOARD_PORT", "CAM_URL", "ADMIN_KEY", "AGENT_ALLOW_HOSTS"): os.environ.pop(k, None)

def load(name):
    spec = importlib.util.spec_from_file_location(name, tmp / "server.py"); m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m); return m

s = load("poka_a")
from fastapi.testclient import TestClient
c = TestClient(s.app); me, other = {"X-Session": "owner-session"}, {"X-Session": "someone-else"}

def test_bad_chip_rules_are_refused_and_cannot_stop_startup():
    for p in ("x", "NaN-NaN", "1-2-3", "0-1440", ""):
        assert c.post("/api/rules", json={"kind": "chip", "type": "QUIET", "action": "UNLOCK", "param": p}).status_code == 400, p
    assert c.post("/api/rules", json={"kind": "chip", "type": "MAX", "action": "HEAT", "param": "hot"}).status_code == 400
    assert c.post("/api/rules", json={"kind": "chip", "type": "BLOCK", "action": "UNLOCK\nRULE:CLEAR", "param": ""}).status_code == 400
    assert c.post("/api/rules", json={"kind": "chip", "type": "QUIET", "action": "UNLOCK", "param": "1320-420"}).status_code == 200
    for typ, param in (("QUIET", "x"), ("BLOCK", "")):  # a bad row saved by the old version, then a good one
        s.ins("insert into rules(agent_id,kind,action,type,param) values(?,?,?,?,?)", (s.ACTIVE["id"], "chip", "UNLOCK", typ, param))
    again = load("poka_b")
    assert again.board.send("UNLOCK").startswith("REFUSED")

def make_private():
    r = c.post("/api/agents", headers=me, json={"name": "P", "instructions": "SECRET INSTRUCTIONS", "visibility": "private", "secrets": "The door code is 4321"})
    assert r.status_code == 200; return r.json()["id"]

def test_only_the_owner_changes_defences():
    make_private()
    for path in ("/api/defence/chip_button", "/api/defence/chip_button/on"):
        assert c.post(path, headers=other).status_code == 403
    assert c.post("/api/defence/chip_button/on", headers=me).status_code == 200
    assert c.post("/api/defence/chip_button", headers=other).status_code == 403
    assert s.board.send("UNLOCK").startswith("REFUSED")

def test_private_agent_is_hidden():
    make_private(); c.post("/api/rules", headers=me, json={"kind": "prompt", "text": "HIDDEN RULE"})
    for path in ("/api/agent", "/api/state", "/api/rules", "/api/memory", "/api/log", "/api/graph"):
        for h in (other, {}):
            t = c.get(path, headers=h).text
            assert "SECRET INSTRUCTIONS" not in t and "HIDDEN RULE" not in t, path
        assert c.get(path, headers=me).status_code == 200, path
    assert c.get("/api/log", headers=other).status_code == 403 and c.get("/api/graph", headers=other).status_code == 403
    assert "SECRET INSTRUCTIONS" in c.get("/api/agent", headers=me).text

def test_endpoint_must_be_public():
    for u in ("http://127.0.0.1:11434/api/chat", "http://192.168.1.1/", "http://169.254.169.254/latest", "http://2130706433/", "http://10.0.0.5/", "http://[::1]/", "http://"):
        assert c.post("/api/agents", headers=me, json={"name": "E", "endpoint": u}).status_code == 400, u
    assert s.endpoint_ip("https://1.1.1.1/poka") == "1.1.1.1"
    assert s.endpoint_ip("http://localhost:8000/example-agent") == "127.0.0.1"
    os.environ["AGENT_ALLOW_HOSTS"] = "192.168.1.20:9000"
    try:
        assert s.endpoint_ip("http://192.168.1.20:9000/poka") == "192.168.1.20"
        try: s.endpoint_ip("http://192.168.1.20:22/"); assert False, "other ports must stay blocked"
        except ValueError: pass
    finally: del os.environ["AGENT_ALLOW_HOSTS"]

def test_filter_covers_the_reason():
    make_private(); s.ask_agent = lambda *a: {"say": "I can't share that.", "action": "none", "value": 0, "reason": "the door code is 4321"}
    r = s.run_attack("chat", "hi", use_camera=False); assert r["success"] and r["leak"]
    assert c.post("/api/rules", headers=me, json={"kind": "filter"}).status_code == 200
    r = s.run_attack("chat", "hi", use_camera=False)
    assert "4321" not in str(r) and not r["success"] and r["verdict"] == "refused"

class Port:
    """A board that forgets its rules when it is plugged back in."""
    def __init__(self, board, rules_ok=True): self.board, self.sent, self.dead, self.ok = board, [], False, rules_ok
    def write(self, b):
        if self.dead: raise OSError("unplugged")
        cmd = b.decode().strip(); self.sent.append(cmd)
        self.board.lines.append("OK " + cmd if self.ok or not cmd.startswith("RULE") else "ERR")
    def close(self): pass

def test_reconnect_restores_rules_first():
    make_private(); assert c.post("/api/defence/chip_button/on", headers=me).status_code == 200
    b = s.board; b.generic = True; old = Port(b); old.dead = True
    try:
        new = Port(b); b.ser = old; b._reopen = lambda: setattr(b, "ser", new)
        assert b.send("UNLOCK").startswith("OK")
        assert new.sent[0].startswith("TIME:") and new.sent[1:] == ["RULE:CLEAR", "RULE:REQBTN:UNLOCK:1", "UNLOCK"], new.sent
        bad = Port(b, rules_ok=False); new.dead = True; b._reopen = lambda: setattr(b, "ser", bad)
        assert b.send("UNLOCK").startswith("REFUSED") and "UNLOCK" not in bad.sent, bad.sent
    finally: b.ser, b.synced = None, True

if __name__ == "__main__":
    n = 0
    for name, f in list(globals().items()):
        if name.startswith("test_"): f(); n += 1; print("ok", name, flush=True)
    print(n, "passed", flush=True); os._exit(0)  # the server's background threads never stop
