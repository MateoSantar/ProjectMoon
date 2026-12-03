"""Cliente mínimo de `texturecraft-cli serve` (JSON lines por stdio, sesión persistente)."""
import base64, json, subprocess, sys, itertools

CLI = r"C:\Program Files\TextureCraft\texturecraft-cli.exe"
RAIZ = r"C:\Users\Pc\craft\out\ejemplos-artcraft"
SALIDA = RAIZ + r"\TextureCraft"


class TC:
    def __init__(self):
        self.p = subprocess.Popen(
            [CLI, "serve", "--read-root", RAIZ, "--write-root", SALIDA],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=sys.stderr,
            text=True, encoding="utf-8", bufsize=1)
        self.ids = itertools.count(1)

    def call(self, method, params=None, ok=True):
        i = next(self.ids)
        self.p.stdin.write(json.dumps({"id": i, "method": method, "params": params or {}}) + "\n")
        self.p.stdin.flush()
        while True:
            line = self.p.stdout.readline()
            if not line:
                raise RuntimeError("serve cerró la salida")
            try:
                msg = json.loads(line)
            except ValueError:
                print("<<", line.rstrip()); continue
            if msg.get("id") == i:
                if ok and "error" in msg:
                    raise RuntimeError(f"{method} {params}: {msg['error']}")
                return msg.get("result", msg)

    def run(self, cmd, params=None, ok=True):
        return self.call("command.run", {"id": cmd, "params": params or {}}, ok)

    def render(self, ruta, **params):
        r = self.call("render", params)
        with open(ruta, "wb") as f:
            f.write(base64.b64decode(r["png"]))
        return {k: v for k, v in r.items() if k != "png"}

    def close(self):
        try:
            self.p.stdin.close(); self.p.wait(10)
        except Exception:
            self.p.kill()
