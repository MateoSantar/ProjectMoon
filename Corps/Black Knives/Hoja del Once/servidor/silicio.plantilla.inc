root        "{{WWW}}/silicio";
index       index.html;
add_header  Cache-Control "no-cache";
add_header  X-Robots-Tag "noindex";
location ~ /\. { deny all; }
location /fuentes/ { alias "{{WWW}}/hoja/fuentes/"; }
location /hilos/ {
    add_header Cache-Control "no-store";
    try_files $uri =404;
}
location / { try_files $uri $uri/ =404; }
