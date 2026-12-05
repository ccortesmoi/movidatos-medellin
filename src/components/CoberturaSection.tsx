"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  calcularPorcentaje,
  CrsId,
  DatosMvp,
  RadioMetros,
} from "@/lib/datos-schema";
import { formatInt, formatPercent } from "@/lib/format";

interface CoberturaSectionProps {
  totalEventos: number;
  escenarios: DatosMvp["escenarios"];
}

type ModoCrs = CrsId | "ambos";

const RADIOS: RadioMetros[] = ["50", "100", "250"];
const MODOS_CRS: { id: ModoCrs; label: string }[] = [
  { id: "6257", label: "CRS 6257" },
  { id: "3116", label: "CRS 3116" },
  { id: "ambos", label: "Comparar ambos" },
];

interface CoberturaChartRow {
  radioLabel: string;
  radio: RadioMetros;
  crs6257: number;
  crs3116: number;
}

export function CoberturaSection({
  totalEventos,
  escenarios,
}: CoberturaSectionProps) {
  const [radioActivo, setRadioActivo] = useState<RadioMetros>("100");
  const [modoCrs, setModoCrs] = useState<ModoCrs>("ambos");

  const conteo6257 = escenarios["6257"].por_radio_m[radioActivo];
  const conteo3116 = escenarios["3116"].por_radio_m[radioActivo];
  const min250 = Math.min(
    escenarios["6257"].por_radio_m["250"],
    escenarios["3116"].por_radio_m["250"]
  );
  const max250 = Math.max(
    escenarios["6257"].por_radio_m["250"],
    escenarios["3116"].por_radio_m["250"]
  );

  const chartData: CoberturaChartRow[] = RADIOS.map((radio) => ({
    radioLabel: `${radio} m`,
    radio,
    crs6257: escenarios["6257"].por_radio_m[radio],
    crs3116: escenarios["3116"].por_radio_m[radio],
  }));

  return (
    <section
      aria-labelledby="cobertura-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            id="cobertura-heading"
            className="text-lg font-semibold text-slate-900"
          >
            3. Cobertura por radio y CRS hipotético
          </h2>
          <p className="text-sm text-slate-600">
            Eventos con mediciones positivas de velocidad e intensidad en la
            misma hora civil hipotética (octubre de 2023).
          </p>
        </div>

        <div className="flex max-w-full flex-wrap items-center gap-2 sm:gap-3">
          <div
            role="group"
            aria-label="Selector de radio en metros"
            className="flex max-w-full flex-wrap gap-1 rounded-xl bg-slate-100 p-1"
          >
            {RADIOS.map((radio) => {
              const active = radioActivo === radio;
              return (
                <button
                  key={radio}
                  type="button"
                  onClick={() => setRadioActivo(radio)}
                  aria-pressed={active}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 ${
                    active
                      ? "bg-white text-indigo-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {radio} m
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Selector de escenario CRS"
            className="flex max-w-full flex-wrap gap-1 rounded-xl bg-slate-100 p-1"
          >
            {MODOS_CRS.map((modo) => {
              const active = modoCrs === modo.id;
              return (
                <button
                  key={modo.id}
                  type="button"
                  onClick={() => setModoCrs(modo.id)}
                  aria-pressed={active}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 ${
                    active
                      ? "bg-white text-indigo-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {modo.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        className={`mt-5 grid grid-cols-1 gap-4 ${
          modoCrs === "ambos" ? "sm:grid-cols-2" : ""
        }`}
      >
        {(modoCrs === "6257" || modoCrs === "ambos") && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
              Hipótesis CRS 6257 — Radio {radioActivo} m
            </p>
            <div className="mt-1 flex items-baseline gap-3">
              <p className="text-2xl font-bold text-slate-900">
                {formatInt(conteo6257)}
              </p>
              <span className="text-sm font-semibold text-indigo-700">
                {formatPercent(calcularPorcentaje(conteo6257, totalEventos))}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              De {formatInt(totalEventos)} eventos totales en octubre de 2023
            </p>
          </div>
        )}

        {(modoCrs === "3116" || modoCrs === "ambos") && (
          <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">
              Hipótesis CRS 3116 — Radio {radioActivo} m
            </p>
            <div className="mt-1 flex items-baseline gap-3">
              <p className="text-2xl font-bold text-slate-900">
                {formatInt(conteo3116)}
              </p>
              <span className="text-sm font-semibold text-sky-700">
                {formatPercent(calcularPorcentaje(conteo3116, totalEventos))}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              De {formatInt(totalEventos)} eventos totales en octubre de 2023
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={chartData}
            margin={{ top: 24, right: 12, left: 0, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="radioLabel"
              tick={{ fill: "#475569", fontSize: 12 }}
              axisLine={{ stroke: "#cbd5e1" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#475569", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "#f1f5f9" }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const row = payload[0].payload as CoberturaChartRow;
                return (
                  <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
                    <p className="font-semibold text-slate-900">
                      Radio {row.radioLabel} (distancia inclusiva)
                    </p>
                    {(modoCrs === "6257" || modoCrs === "ambos") && (
                      <p className="mt-1 text-indigo-700">
                        CRS 6257: <strong>{formatInt(row.crs6257)}</strong> (
                        {formatPercent(
                          calcularPorcentaje(row.crs6257, totalEventos)
                        )}
                        )
                      </p>
                    )}
                    {(modoCrs === "3116" || modoCrs === "ambos") && (
                      <p className="text-sky-700">
                        CRS 3116: <strong>{formatInt(row.crs3116)}</strong> (
                        {formatPercent(
                          calcularPorcentaje(row.crs3116, totalEventos)
                        )}
                        )
                      </p>
                    )}
                  </div>
                );
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            {(modoCrs === "6257" || modoCrs === "ambos") && (
              <Bar
                name="CRS 6257 (hipótesis)"
                dataKey="crs6257"
                fill="#4f46e5"
                radius={[6, 6, 0, 0]}
                maxBarSize={56}
              >
                <LabelList
                  dataKey="crs6257"
                  position="top"
                  fill="#3730a3"
                  fontSize={modoCrs === "ambos" ? 10 : 11}
                  fontWeight={600}
                  formatter={(value: unknown) =>
                    typeof value === "number" ? formatInt(value) : ""
                  }
                />
              </Bar>
            )}
            {(modoCrs === "3116" || modoCrs === "ambos") && (
              <Bar
                name="CRS 3116 (hipótesis)"
                dataKey="crs3116"
                fill="#0284c7"
                radius={[6, 6, 0, 0]}
                maxBarSize={56}
              >
                <LabelList
                  dataKey="crs3116"
                  position="top"
                  fill="#0369a1"
                  fontSize={modoCrs === "ambos" ? 10 : 11}
                  fontWeight={600}
                  formatter={(value: unknown) =>
                    typeof value === "number" ? formatInt(value) : ""
                  }
                />
              </Bar>
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
        <p className="font-semibold text-amber-900">
          Advertencias metodológicas y límites de interpretación
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li>
            <strong>Hipótesis alternativas (no sumables):</strong> CRS 6257 y CRS
            3116 representan supuestos alternativos de referencia espacial; nunca
            deben sumarse ni interpretarse como ubicaciones verificadas.
          </li>
          <li>
            <strong>Distancia inclusiva y hora civil hipotética:</strong> los
            cruces usan distancia euclidiana inclusiva y ventana{" "}
            <code>[HH:00, HH+1:00)</code> pendiente de confirmación.
          </li>
          <li>
            <strong>Ambigüedad vial:</strong> ampliar el radio a 250 m incrementa
            el conteo ({formatInt(min250)}–{formatInt(max250)}), pero introduce
            mayor ambigüedad por vías cercanas o paralelas.
          </li>
          <li>
            <strong>Sin inferencia causal ni calidad garantizada:</strong>{" "}
            mediciones positivas no equivalen a calidad de medición; no inferir
            causalidad, riesgo ni velocidad de los vehículos involucrados.
          </li>
        </ul>
      </div>
    </section>
  );
}
