# -*- coding: utf-8 -*-
"""Cliente mínimo del modo `serve` (JSON lines por stdio) de materialcraft-cli."""
import json
import subprocess

CLI = r"C:\Program Files\MaterialCraft\materialcraft-cli.exe"


class MC:
    def __init__(self, raiz):
        self.p = subprocess.Popen(
            [CLI, "serve", "--read-root", raiz, "--write-root", raiz],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
            text=True, encoding="utf-8", bufsize=1)
        self.n = 0

    def __call__(self, method, params=None, ok_error=False):
        self.n += 1
        msg = {"id": self.n, "method": method, "params": params or {}}
        self.p.stdin.write(json.dumps(msg, ensure_ascii=False) + "\n")
        self.p.stdin.flush()
        while True:
            line = self.p.stdout.readline()
            if not line:
                raise RuntimeError("serve terminó: " + self.p.stderr.read())
            r = json.loads(line)
            if r.get("id") == self.n:
                break
        if "error" in r and r["error"]:
            if ok_error:
                return r
            raise RuntimeError(f"{method} {json.dumps(params)[:300]} -> {r['error']}")
        return r.get("result")

    def close(self):
        try:
            self.p.stdin.close()
            self.p.wait(10)
        except Exception:
            self.p.kill()
