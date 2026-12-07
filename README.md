# dcid-m3-web

Aplicación web React construida con Vite.

## Integración continua con GitHub Actions

El workflow [CI](.github/workflows/ci.yml) se ejecuta en cada `push`, en los
eventos habituales de pull request y también se puede iniciar manualmente.
Tiene tres jobs independientes:

1. **Pruebas y compilación**: instala dependencias con `npm ci` y Node.js 22,
   ejecuta las pruebas y genera `reporte-pruebas` en formato JUnit. Si pasan,
   compila con Vite y guarda `dist/` como artefacto `web-dist`.
2. **Código**: ESLint con `eslint-plugin-security` analiza `src` y falla por
   cualquier advertencia o error. Detecta patrones sospechosos, que deben
   revisarse y pueden ser falsos positivos; no es un escáner de secretos.
3. **Contenedor**: Hadolint analiza el Dockerfile y falla ante cualquier nivel
   de hallazgo. Después se construye y arranca la imagen, y Grype busca sus
   vulnerabilidades. Grype falla para severidades conocidas desde `negligible`,
   incluyendo vulnerabilidades sin solución; las de severidad desconocida pueden
   aparecer sin activar ese umbral.

Un fallo detiene los pasos siguientes de su job y hace fallar el workflow; los
otros jobs pueden continuar para mostrar sus resultados. El reporte se intenta
guardar incluso si fallan las pruebas, siempre que se haya generado y no se
cancele la ejecución. Los artefactos se conservan hasta 7 días, sujeto a las
políticas del repositorio.

Las pruebas actuales comprueban componentes, no toda la web ni las API. El
pipeline no publica imágenes ni despliega la aplicación.

La imagen usa Nginx sin privilegios y actualiza paquetes Alpine durante la
construcción. El pipeline descarga las versiones actuales de las imágenes base.
Grype puede seguir fallando por vulnerabilidades sin parche o nuevas; no se
desactiva el análisis para obtener CI verde.

Para activar el workflow, hacé commit y push de los cambios en este repositorio.
En GitHub entrá en **Actions > CI**, elegí una ejecución y su job para ver los
logs; en **Artifacts** podés descargar la compilación. Para usar **Run workflow**,
el archivo primero debe estar en la rama predeterminada. GitHub Actions debe
estar habilitado y el uso está sujeto a los límites de la cuenta.

Desde esta carpeta, con Node.js 22, podés ejecutar `npm ci`, `npm test`,
`npm run build` y `npx --no-install eslint src --max-warnings=0`. `npm ci`
reemplaza `node_modules`.

## Docker

```powershell
docker build -t entradasya-web .
docker run --rm -p 8080:8080 entradasya-web
```

La imagen sirve la web en `http://localhost:8080` con Nginx y soporta las rutas
del frontend. **No conecta por sí sola las API**: `/api/` devuelve 502 hasta
que se configure el enrutamiento. El proxy de `vite.config.js` solo funciona en
desarrollo; para un despliegue hay que configurar un proxy externo que dirija
`/api` a los servicios, o construir la aplicación con una URL de API adecuada.
Para la segunda opción usá `docker build --build-arg
VITE_API_BASE=https://ejemplo.com/api -t entradasya-web .` y configurá CORS
cuando corresponda.
Las variables `VITE_` se incorporan al código del navegador y no deben contener
secretos. La configuración de ejemplo está en [`.env.example`](.env.example).
