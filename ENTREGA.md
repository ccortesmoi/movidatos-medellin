# Estado de entrega · Rama 05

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

## Rúbrica de la guía UNAL

| Criterio | Peso | Evidencia | Pendiente |
|---|---:|---|---|
| Uso del dato | 25 % | Tres fuentes municipales, corte, atribución, limpieza y condiciones en README y DATA_LICENSES | Confirmar la modalidad de cada recurso antes de publicar. |
| Producto | 25 % | Tres funciones sobre datos reales verificadas en escritorio y móvil emulado | Probar la URL pública en celular y computador. |
| Hallazgo | 20 % | Pregunta, denominador y sensibilidad al CRS y al radio. A 100 m, 284–285 de 2.249 | Grabar la comparación dentro del tablero. |
| Calidad técnica | 15 % | Procesamiento en servidor, validación Zod, caché por ruta y mtime, errores controlados, build y pruebas | Comprobar la función desplegada. |
| Video y README | 15 % | README con ejecución, IA y atribuciones. PITCH de 1:50 | Incorporar cinco nombres y enlaces, grabar y entregar video de máximo dos minutos. |

## Secuencia de cierre

1. Clonar el bundle final y comprobar main con git log.
2. Completar los cinco nombres y registrar ese cambio en un commit.
3. GitHub privado con autorización. Resolver la reutilización de los datos y obtener autorización antes de activar cualquier despliegue accesible al público, incluidas previews. Importar en Vercel según README.
4. Sobre la URL definitiva, abrir en móvil y computador, recargar y comprobar octubre de 2023, 2.249 eventos y las cuatro franjas. Cambiar a FT y verificar 88,4 % aproximadamente. Comparar a 100 m (284/285) y 250 m (797/805). Comprobar GET /api/datos, JSON agregado y respuesta HTTP 200. Verificar legibilidad, scroll y controles táctiles.
5. Completar URL de Vercel, enlace al repositorio y al video en README. Grabar el recorrido del PITCH y controlar su duración.

Cambios de la Rama 05: documentación ampliada y reglas de exclusión para Vercel local, archivos privados y originales. Se conservaron BRIEF.md, AGENTS.md, componentes, pruebas, configuración, dependencias, lockfile y JSON del MVP. El paquete excluye compilados y node_modules.

Se incorporaron NOTAS.md y PROMPT_INICIAL.md como antecedentes del desarrollo.
