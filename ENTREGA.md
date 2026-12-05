# Estado de entrega · Rama 05

**Autor: Carlos Daniel Cortés Morales.**

## Qué se verificó

Se clonó main del bundle completo y se verificaron sus cinco commits hasta 797e8a16624213947d33925011991f3838538559. git bundle verify y git fsck --full finalizaron correctamente.

| Comprobación sobre la copia entregada | Resultado |
|---|---|
| Instalación con npm ci y lockfile, Node 24.22.3 | Correcta. npm comunicó advertencias de mantenimiento de Recharts 2 y ESLint 9. |
| npm test | 10/10 con Vitest. Cubre coherencia, datos ausentes o malformados, denominadores y respuesta de API. |
| npm run typecheck y npm run lint | Ambos terminaron con código 0. |
| npm run build | Código 0. Next.js 16.5.0 generó la página y la ruta dinámica /api/datos. El manifiesto de trazado de la función incluye data/datos_mvp.json. |
| Servidor de producción local | GET /api/datos respondió con 2.249 eventos y sin propiedad mapa. |
| Chromium, 390 × 860 y 1366 × 860 | El tablero cargó en ambos tamaños. Se ejercitaron Todos/ARS/CCTV/FT y la comparación de ambos CRS en los tres radios. Las seis cifras emparejadas coincidieron. Sin errores de JavaScript ni desbordamiento horizontal global. Emulación de viewport, sin ensayo en teléfono físico. |
| Archivos de distribución | Revisión de rutas, JSON agregado y búsqueda por firmas de tokens y claves privadas. Sin coincidencias en los 35 blobs históricos alcanzables revisados. Sin Excel, tablas individuales, .env ni credenciales detectadas. La metadata Git conserva la identidad de autoría de los commits. |

## Aceptación en producción

Vercel muestra el commit `8f6ce94` de `main` en Production, en estado Ready y con 32 s de compilación. El proyecto se renombró a `movidatos-medellin` y se añadió el dominio definitivo. [Aplicación con acceso restringido](https://movidatos-medellin.vercel.app/) · [Repositorio privado](https://github.com/ccortesmoi/movidatos-medellin).

| Prueba | Resultado |
|---|---|
| Protección | Vercel Authentication configurado en All Deployments. Ocho solicitudes GET anónimas a `/` y `/api/datos` devolvieron HTTP 302 hacia Vercel, sin JSON, en el dominio definitivo, el anterior y los dos alias de rama y despliegue mostrados por Vercel. |
| API autenticada | `/api/datos` entregó JSON legible con periodo, estado, total de eventos, escenarios, bloques horarios y cobertura SIMM. |
| Panorama | Octubre de 2023, 2.249 eventos, 72,5 diarios y máximo entre 06:00 y 11:59 con 766 eventos (34,1 %). |
| Disponibilidad SIMM | Los cuatro filtros respondieron. Todos 97,70 %, ARS 98,04 %, CCTV 98,48 % y FT 88,43 %. |
| Cobertura por radio y CRS | Los radios y filtros respondieron. Para CRS 6257 / 3116 se observaron 118 / 116 a 50 m, 284 / 285 a 100 m y 797 / 805 a 250 m. |
| Consola y tamaños de pantalla | Sin errores de la aplicación durante la prueba de escritorio. La consola registró mensajes de una extensión del navegador. La validación a 390 px se realizó en la copia local. Falta repetirla en producción. |

El filtro de Build Logs mostró avisos por `cache-dir` desconocido para npm, versiones sin mantenimiento de Recharts 2.15.4 y ESLint 9.39.5, y el postinstall de esbuild 0.28.2 pendiente de inclusión en `allowScripts`. La compilación y las pruebas funcionales finalizaron correctamente. Estos mensajes no requieren cambios para la entrega restringida. Revisar la configuración npm y las dependencias cuando se planifique su actualización, sin aprobar scripts a ciegas.

## Rúbrica de la guía UNAL

| Criterio | Peso | Evidencia | Pendiente para la entrega restringida |
|---|---:|---|---|
| Uso del dato | 25 % | Tres fuentes atribuidas y metodología documentada. Modalidades específicas de licencia aún sin confirmar. | — |
| Producto | 25 % | Tres funciones verificadas en producción con sesión autorizada. | Verificar vista móvil en producción y acceso del evaluador. |
| Hallazgo | 20 % | La interfaz mostró 284–285 de 2.249 eventos a 100 m, con dos CRS hipotéticos y un denominador explícito. | — |
| Calidad técnica | 15 % | 10/10 pruebas locales, TypeScript y lint correctos, compilación Ready y JSON autenticado. | — |
| Video y README | 15 % | README con la URL de producción y documentación técnica. No se presenta video. | Entrega parcial del criterio original; no se planifica video. |

## Pendientes de cierre académico

1. Verificar la legibilidad y los controles táctiles en móvil sobre el dominio de producción.
2. Asegurar que el evaluador pueda acceder al repositorio privado y al despliegue restringido con su cuenta autorizada.


La entrega identifica un único autor; la guía original solicita cinco integrantes y una URL pública. No se presume una excepción académica.

La publicación abierta requiere resolver las condiciones de reutilización y obtener autorización. La hipótesis Creative Commons documentada en DATA_LICENSES.md no sustituye la confirmación de las modalidades específicas.
