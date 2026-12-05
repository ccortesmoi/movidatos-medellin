# BRIEF — MoviDatos Medellín

**Estado:** prototipo interno, licencias pendientes. Periodo: octubre de 2023.

**Problema y pregunta:** los datos de siniestralidad y monitoreo están dispersos. ¿Cuándo se concentran los siniestros viales registrados en Medellín y qué capacidad tienen los sistemas de monitoreo de tránsito para contextualizarlos durante octubre de 2023?

**Usuario y valor:** analistas de movilidad y seguridad vial; secundariamente estudiantes y ciudadanos. Priorizar franjas para estudios posteriores e identificar limitaciones de cobertura mediante evidencia histórica.

## Tres funcionalidades en una página responsiva
| Función | Visualización | Datos |
|---|---|---|
| Panorama | Total, promedio diario y barras de seis horas | `total_eventos`, `periodo`, `horas_ciudad_por_bloque` |
| Monitoreo | Disponibilidad y selector ARS/CCTV/FT | `cobertura_simm` |
| Cobertura | Selectores de radio y CRS, barras, conteos y porcentajes | `escenarios.*.por_radio_m` |

## Hallazgo y reglas
A 100 m y en la misma hora, 284–285 de 2.249 eventos tienen mediciones positivas de velocidad e intensidad: aproximadamente uno de cada ocho. A 250 m son 797–805, con mayor ambigüedad. Ambos CRS son hipótesis alternativas, nunca sumarlos. Distancia euclidiana inclusiva y hora civil [HH:00, HH+1:00), pendiente de confirmación. No inferir causalidad, riesgo por vehículo, calzada, sentido o velocidad de los vehículos siniestrados. Presencia de fila no equivale a calidad de medición. Inventario de cámaras de 2026 sin vigencia histórica confirmada. No exponer registros privados ni grupos pequeños.

## Datos y arquitectura
Reutilizar `datos_mvp.json` e `informe_final_datos.md`. Añadir `por_radio_m` para 50/100/250 m: 6257 = 118/284/797; 3116 = 116/285/805. Calcular porcentajes desde conteos. Next.js, TypeScript, Tailwind y Recharts; API propia que lea y valide el JSON local con caché y manejo de errores. Sin servicios externos en ejecución. GitHub privado y pruebas locales hasta confirmar licencias de las tres fuentes y revisar privacidad, incluidas diferencias entre escenarios y filtros. Publicar en Vercel solo tras autorización. README con fuentes, licencias, corte y uso de IA.

**Versión 2:** mapas, datos en vivo, alertas, predicción, evaluación causal, autenticación, base de datos y chatbot.

**Aceptación:** cuatro bloques suman 2.249; seis cruces coinciden con informe; escenarios no se suman; disponibilidad = (esperadas−ausentes)/esperadas; mostrar periodo, denominadores e incertidumbre; probar móvil, escritorio y JSON inválido/ausente. Roles sugeridos: datos, producto, frontend, backend, QA/pitch; asignación nominal pendiente. Codex presenta plan antes de programar.
