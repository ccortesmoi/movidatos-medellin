# Reglas de desarrollo — MoviDatos Medellín
- Leer BRIEF.md y data/datos_mvp.json antes de proponer cambios. El brief define el alcance; este archivo define las reglas de ejecución.
- Presentar primero un plan breve y esperar aprobación antes de escribir código. Implementar por bloques verificables, sin ampliar alcance.
- Next.js App Router, TypeScript estricto, Tailwind y Recharts. Una página responsiva, API propia /api/datos, JSON local como única fuente. Validar esquema y coherencia en servidor, cachear datos válidos y devolver error controlado si falta o es inválido (sin inventar cifras).
- Tres funcionalidades exclusivamente: panorama, disponibilidad SIMM, cobertura por radio y CRS. Calcular indicadores a partir de conteos. No usar mapa, login, BD, chatbot ni APIs externas.
- Mantener octubre de 2023 visible. CRS 6257 y 3116 son hipótesis alternativas; no sumarlos ni presentar ubicaciones como verificadas. Explicar distancia inclusiva, misma hora civil hipotética, medidas positivas y ambigüedad vial. No inferir riesgo, causalidad ni velocidad de vehículos involucrados. Presencia de registro no significa calidad.
- No descargar ni reprocesar originales. No incluir datos privados, identificadores ni coordenadas individuales. No publicar ni desplegar datos hasta confirmar licencias y revisar privacidad, incluidas diferencias entre agregados. Repositorio privado; no subir secretos. No modificar datos sin autorización.
- Verificar cuatro bloques = 2249; cobertura 6257 = 118/284/797 y 3116 = 116/285/805 para 50/100/250 m; disponibilidad = 1 - ausentes/esperadas. Validar límites, denominadores, estados de carga/error y selector de ambos escenarios. Probar móvil y escritorio, ejecutar lint, comprobación TypeScript, pruebas y build antes de dar por terminado cada bloque aplicable.
- Documentar comandos, cambios y resultados de pruebas. No afirmar pruebas que no se ejecutaron. Proponer commits pequeños; no hacer push ni desplegar sin permiso.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
