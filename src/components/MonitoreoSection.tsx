"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  calcularDisponibilidad,
  calcularDisponibilidadGlobal,
  CoberturaSimmItem,
  SubsistemaSimm,
} from "@/lib/datos-schema";
import { formatDecimal, formatInt, formatPercent } from "@/lib/format";

interface MonitoreoSectionProps {
  coberturaSimm: CoberturaSimmItem[];
}

type FiltroSubsistema = "Todos" | SubsistemaSimm;

const OPCIONES_FILTRO: FiltroSubsistema[] = ["Todos", "ARS", "CCTV", "FT"];

const SUBSISTEMA_DESCRIPCION: Record<FiltroSubsistema, string> = {
  Todos: "Consolidado ponderado por horas calendario de ARS, CCTV y FT",
  ARS: "Subsistema ARS",
  CCTV: "Subsistema CCTV",
  FT: "Subsistema FT",
};

interface SimmChartRow {
  subsistema: SubsistemaSimm;
  disponibilidadPct: number;
  horasAusentes: number;
  horasCalendario: number;
  activo: boolean;
}

export function MonitoreoSection({ coberturaSimm }: MonitoreoSectionProps) {
  const [seleccion, setSeleccion] = useState<FiltroSubsistema>("Todos");

  const global = calcularDisponibilidadGlobal(coberturaSimm);
  const itemSeleccionado =
    seleccion === "Todos"
      ? null
      : coberturaSimm.find((item) => item.subsistema === seleccion) ?? null;

  const horasAusentesActivas = itemSeleccionado
    ? itemSeleccionado.horas_ausentes
    : global.horasAusentes;
  const horasCalendarioActivas = itemSeleccionado
    ? itemSeleccionado.horas_calendario
    : global.horasCalendario;
  const disponibilidadActiva = itemSeleccionado
    ? calcularDisponibilidad(
        itemSeleccionado.horas_ausentes,
        itemSeleccionado.horas_calendario
      )
    : global.disponibilidad;

  const chartData: SimmChartRow[] = coberturaSimm.map((item) => ({
    subsistema: item.subsistema,
    disponibilidadPct:
      calcularDisponibilidad(item.horas_ausentes, item.horas_calendario) * 100,
    horasAusentes: item.horas_ausentes,
    horasCalendario: item.horas_calendario,
    activo: seleccion === "Todos" || seleccion === item.subsistema,
  }));

  return (
    <section
      aria-labelledby="monitoreo-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="monitoreo-heading"
            className="text-lg font-semibold text-slate-900"
          >
            2. Disponibilidad del monitoreo SIMM
          </h2>
          <p className="text-sm text-slate-600">
            Disponibilidad calculada como{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">
              1 − ausentes / esperadas
            </code>{" "}
            en octubre de 2023.
          </p>
        </div>

        <div
          role="group"
          aria-label="Selector de subsistema SIMM"
          className="flex max-w-full flex-wrap gap-1 rounded-xl bg-slate-100 p-1"
        >
          {OPCIONES_FILTRO.map((opcion) => {
            const active = seleccion === opcion;
            return (
              <button
                key={opcion}
                type="button"
                onClick={() => setSeleccion(opcion)}
                aria-pressed={active}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opcion}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
          <p className="text-xs font-medium text-emerald-800">
            Disponibilidad ({seleccion})
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-950">
            {formatPercent(disponibilidadActiva * 100, 2)}
          </p>
          <p className="mt-1 text-xs text-emerald-800">
            {SUBSISTEMA_DESCRIPCION[seleccion]}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-medium text-slate-500">
            Horas calendario esperadas
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {formatInt(horasCalendarioActivas)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Denominador de disponibilidad
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-medium text-slate-500">Horas ausentes</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {formatInt(horasAusentesActivas)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {formatPercent(
              (horasAusentesActivas / horasCalendarioActivas) * 100,
              2
            )}{" "}
            sobre esperadas
          </p>
        </div>
      </div>

      <div className="mt-6 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={chartData}
            margin={{ top: 24, right: 12, left: 0, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="subsistema"
              tick={{ fill: "#475569", fontSize: 12 }}
              axisLine={{ stroke: "#cbd5e1" }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tickFormatter={(v: number) => `${v}%`}
              tick={{ fill: "#475569", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "#f1f5f9" }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const row = payload[0].payload as SimmChartRow;
                return (
                  <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
                    <p className="font-semibold text-slate-900">
                      Subsistema {row.subsistema}
                    </p>
                    <p className="mt-1 text-slate-700">
                      Disponibilidad:{" "}
                      <strong>{formatDecimal(row.disponibilidadPct, 2)}%</strong>
                    </p>
                    <p className="text-slate-600">
                      Ausentes: {formatInt(row.horasAusentes)} /{" "}
                      {formatInt(row.horasCalendario)} h
                    </p>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="disponibilidadPct"
              radius={[6, 6, 0, 0]}
              maxBarSize={72}
            >
              {chartData.map((entry) => (
                <Cell
                  key={entry.subsistema}
                  fill={entry.activo ? "#059669" : "#cbd5e1"}
                />
              ))}
              <LabelList
                dataKey="disponibilidadPct"
                position="top"
                fill="#065f46"
                fontSize={11}
                fontWeight={600}
                formatter={(value: unknown) =>
                  typeof value === "number" ? `${formatDecimal(value, 1)}%` : ""
                }
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 text-xs text-slate-500">
        Nota: La disponibilidad global (&ldquo;Todos&rdquo;) se calcula como{" "}
        <code>1 − suma(horas_ausentes) / suma(horas_calendario)</code>, no como
        promedio simple de porcentajes. Presencia de registro no equivale a
        calidad de medición.
      </p>
    </section>
  );
}
