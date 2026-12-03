# -*- coding: utf-8 -*-
"""Cliente mínimo del MCP de CADCraft por stdio (sesión headless)."""
import json
import subprocess

CLI = r"C:\Program Files\ArtCraft\CADCraft\cadcraft-cli.exe"


class Cad:
    def __init__(self):
        self.p = subprocess.Popen([CLI, "mcp"], stdin=subprocess.PIPE,
                                  stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        self.n = 0
        self._rpc("initialize", {"protocolVersion": "2024-11-05", "capabilities": {},
                                 "clientInfo": {"name": "gen", "version": "1"}})
        self._send({"jsonrpc": "2.0", "method": "notifications/initialized"})

    def _send(self, o):
        self.p.stdin.write((json.dumps(o) + "\n").encode("utf-8"))
        self.p.stdin.flush()

    def _rpc(self, method, params):
        self.n += 1
        self._send({"jsonrpc": "2.0", "id": self.n, "method": method, "params": params})
        while True:
            line = self.p.stdout.readline()
            if not line:
                raise RuntimeError("el servidor MCP se cerró")
            o = json.loads(line.decode("utf-8"))
            if o.get("id") == self.n:
                if "error" in o:
                    raise RuntimeError(f"{method} {params}: {o['error']}")
                return o["result"]

    def tool(self, name, args=None):
        r = self._rpc("tools/call", {"name": name, "arguments": args or {}})
        txt = "".join(c.get("text", "") for c in r.get("content", []) if c.get("type") == "text")
        if r.get("isError"):
            raise RuntimeError(f"{name} {json.dumps(args, ensure_ascii=False)[:300]}: {txt}")
        try:
            return json.loads(txt)
        except Exception:
            return txt

    def x(self, command, **params):
        """Ejecuta un comando del motor con parámetros JSON."""
        return self.tool("execute", {"command": command, "params": params})

    def close(self):
        try:
            self.p.stdin.close()
            self.p.wait(timeout=10)
        except Exception:
            self.p.kill()
