# MoviDatos Medellín — Prototipo Interno (MVP)

Dashboard web interactivo de uso interno para explorar la concentración horaria de siniestros viales registrados en Medellín y la capacidad de cobertura de los sistemas de monitoreo de tránsito (SIMM) durante **octubre de 2023 (`2023-10`)**.

## Alcance del MVP

Una única página responsiva respaldada por una API local (`GET /api/datos`) que lee, valida y cachea `data/datos_mvp.json` en el servidor:

1. **Panorama de siniestralidad:** total de eventos (`2.249`), promedio diario sobre 31 días y distribución por bloques de seis horas (`00:00–05:59`, `06:00–11:59`, `12:00–17:59`, `18:00–23:59`).
2. **Disponibilidad del monitoreo SIMM:** selector de subsistema (`Todos`, `ARS`, `CCTV`, `FT`) con cálculo `1 - horas_ausentes / horas_calendario` (la vista `Todos` usa `1 - suma(horas_ausentes) / suma(horas_calendario)`).
3. **Cobertura por radio y CRS hipotético:** selectores de radio (`50 m`, `100 m`, `250 m`) y escenario CRS (`6257`, `3116` o comparación lado a lado sin sumarlos).

## Fuentes originales, corte y estado de licencias

- **Siniestralidad:** https://www.medellin.gov.co/servidormapas/rest/services/transporte/VM_Accidentes/MapServer/0
- **Fotodetección:** https://www.medellin.gov.co/servidormapas/rest/services/transporte/VM_Pico_y_Placa/MapServer/0
- **Datos de tránsito SIMM:** https://www.medellin.gov.co/es/secretaria-de-movilidad/observatorio-de-movilidad/componente-de-transito/
- **Diccionario SIMM:** https://www.medellin.gov.co/es/wp-content/uploads/2023/09/Diccionario-BD-de-trafico-SMM.pdf

- **Fuente local del prototipo:** `data/datos_mvp.json` (agregados históricos sin identificadores ni coordenadas individuales).
- **Corte temporal:** el periodo analizado corresponde a **octubre de 2023 (`2023-10`)**; el inventario de fotodetección fue consultado en **diciembre de 2026** (sin vigencia histórica confirmada para octubre de 2023).
- **Licencias y privacidad:** las licencias específicas de las fuentes permanecen **sin confirmar**. Prototipo exclusivamente de uso interno y local; no publicar el repositorio ni desplegar en entornos públicos (por ejemplo, Vercel) hasta confirmar licencias y completar la revisión de privacidad.
- **Notas metodológicas:**
  - Los CRS `6257` y `3116` son hipótesis alternativas; nunca deben sumarse ni interpretarse como ubicaciones verificadas.
  - Los cruces usan distancia euclidiana inclusiva y misma hora civil hipotética `[HH:00, HH+1:00)`, pendiente de confirmación.
  - La presencia de mediciones positivas de velocidad e intensidad no equivale a calidad de medición, y aumentar el radio a `250 m` incrementa la ambigüedad vial.
  - No inferir causalidad, riesgo por vehículo, calzada, sentido ni velocidad de los vehículos involucrados.

## Uso de IA en el desarrollo

La estructura de la aplicación Next.js, validación con Zod, componentes de visualización con Recharts, pruebas unitarias con Vitest y documentación fueron implementadas con asistencia de IA bajo las reglas definidas en `BRIEF.md` y `AGENTS.md`, verificando cada bloque mediante comprobación de tipos, linter, pruebas automatizadas y compilación.

## Ejecución local

Requisitos: Node.js 24.x (validado con 24.22.3). En Windows PowerShell, usar `npm.cmd` si la política de ejecución restringe `npm.ps1`.

```bash
# 1. Instalación reproducible de dependencias
npm ci

# 2. Ejecutar en modo desarrollo
npm run dev
```

Abrir `http://localhost:3000` en el navegador.

### Comandos de verificación

```bash
npm run typecheck   # Comprobación estricta de TypeScript (tsc --noEmit)
npm run lint        # ESLint
npm test            # Pruebas unitarias con Vitest
npm run build       # Compilación de producción Next.js
```
## Pregunta y usuarios

¿Cuándo se concentran los siniestros registrados en Medellín y hasta qué punto las mediciones SIMM permiten contextualizarlos? El tablero apoya a analistas de movilidad, estudiantes y ciudadanos interesados en la cobertura de observación.

## Hallazgo y método

De 2.249 eventos, 284 o 285 tienen alguna medición positiva de velocidad e intensidad en la misma hora y a 100 m, según el CRS supuesto. Es aproximadamente uno de cada ocho. El bloque con más registros es 06:00–11:59, con 766. Estas cifras describen registros y disponibilidad espacial y temporal.

Se conservaron siniestros distintos que compartían coordenadas, velocidades nulas, intensidades cero y horas ausentes como estados diferenciados. Se excluyeron del cruce espacial 7.440 observaciones de ubicación anómala. Se ensayaron EPSG:6257 y EPSG:3116, reproyectando a 9377. Se cuenta cada evento una vez por escenario y radio. El tablero lee solo agregados y calcula porcentajes desde sus denominadores. Los usos y atribuciones de los datos se detallan en [DATA_LICENSES.md](DATA_LICENSES.md).

## Equipo y entrega

Cátedra Industria TI, Universidad Nacional de Colombia, sede Medellín. Integrantes (cinco nombres pendientes de confirmación por el equipo): 1. ___ · 2. ___ · 3. ___ · 4. ___ · 5. ___.

URL definitiva de Vercel: pendiente de autorización de publicación.

Antigravity asistió el desarrollo; el equipo reportó una auditoría externa posterior. Codex apoyó el trabajo previo de datos y la preparación documental y técnica de esta copia. El guion está en [PITCH.md](PITCH.md) y la evidencia de ejecución, rúbrica y pendientes en [ENTREGA.md](ENTREGA.md).

## GitHub y Vercel

Usar Node 24.x y el lockfile. Desde la raíz ejecutar `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` y `npm start`. En Windows puede usarse `npm.cmd`. La consulta de datos funciona desde el archivo local, sin variables de entorno de aplicación, llaves ni base de datos.

El paquete Git conserva la rama main y el historial del equipo. Antes del envío, revisar git status, git log y git remote -v. Con autorización, configurar el remoto privado de GitHub y subir main.

Tras resolver permisos de datos y autorizar publicación, importar el repositorio en Vercel, seleccionar Next.js y la raíz que contiene package.json, Node 24.x, instalación con npm ci y compilación con npm run build. Mantener la salida predeterminada de Next.js y comprobar que la función /api/datos recibe data/datos_mvp.json. Validar la URL antes de registrarla aquí. [Documentación de Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)
