"""Anuncia nombres .local en la red (mDNS) apuntando a esta PC.

Uso: python mdns.py --ip 10.0.0.5 --puerto 80 hojadelonce.local silicio.hojadelonce.local
Corre hasta que lo cierren (detener.ps1 lo mata por su PID).
"""
import argparse
import socket
import sys
import time

from zeroconf import IPVersion, ServiceInfo, Zeroconf


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--ip", required=True)
    p.add_argument("--puerto", type=int, default=80)
    p.add_argument("nombres", nargs="+")
    a = p.parse_args()

    zc = Zeroconf(interfaces=[a.ip], ip_version=IPVersion.V4Only)
    infos = []
    for i, nombre in enumerate(a.nombres):
        host = nombre.rstrip(".") + "."
        etiqueta = nombre.split(".")[0]
        info = ServiceInfo(
            "_http._tcp.local.",
            f"{etiqueta}-{i}._http._tcp.local.",
            addresses=[socket.inet_aton(a.ip)],
            port=a.puerto,
            server=host,
            properties={"path": "/"},
        )
        zc.register_service(info, allow_name_change=True)
        infos.append(info)
        print(f"anunciado {host} -> {a.ip}", flush=True)

    try:
        while True:
            time.sleep(3600)
    except KeyboardInterrupt:
        pass
    finally:
        for info in infos:
            zc.unregister_service(info)
        zc.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
