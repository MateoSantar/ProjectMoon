"""Genera un QR en SVG (y lo muestra en la terminal).

Uso: python qr.py URL salida.svg [--sin-terminal]
"""
import sys

import qrcode
import qrcode.image.svg


def main() -> int:
    url, salida = sys.argv[1], sys.argv[2]
    qr = qrcode.QRCode(border=2, error_correction=qrcode.constants.ERROR_CORRECT_M)
    qr.add_data(url)
    qr.make(fit=True)
    qr.make_image(image_factory=qrcode.image.svg.SvgPathFillImage).save(salida)
    if "--sin-terminal" not in sys.argv:
        try:
            qr.print_ascii(invert=True)
        except UnicodeEncodeError:
            pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
