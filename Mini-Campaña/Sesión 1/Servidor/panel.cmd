@echo off
rem Abre el panel de admin del servidor (solo en esta PC). Cerrá esta ventana para apagar el panel.
title Panel del servidor de la campaña
python "%~dp0panel\panel.py" %*
