"use client";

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
  BloqueHorario,
  calcularPorcentaje,
  calcularPromedioDiarioOctubre,
} from "@/lib/datos-schema";
import { formatDecimal, formatInt, formatPercent } from "@/lib/format";

interface PanoramaSectionProps {
  periodo: string;
  totalEventos: number;
  bloques: BloqueHorario[];
}

const BLOCK_LABELS: Record<BloqueHorario["inicio"], string> = {
  0: "00:00 – 05:59",
  6: "06:00 – 11:59",
  12: "12:00 – 17:59",
  18: "18:00 – 23:59",
};

interface BloqueChartRow {
  franja: string;
  eventos: number;
  porcentaje: number;
  esPico: boolean;
}

export function PanoramaSection({
  periodo,
  totalEventos,
  bloques,
}: PanoramaSectionProps) {
  const promedioDiario = calcularPromedioDiarioOctubre(totalEventos);
  const maxEventos = Math.max(...bloques.map((b) => b.eventos));
  const bloquePico = bloques.find((b) => b.eventos === maxEventos);

  const chartData: BloqueChartRow[] = bloques.map((b) => ({
    franja: BLOCK_LABELS[b.inicio],
    eventos: b.eventos,
    porcentaje: calcularPorcentaje(b.eventos, totalEventos),
    esPico: b.eventos === maxEventos,
  }));

  return (
    <section
      aria-labelledby="panorama-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="panorama-heading"
            className="text-lg font-semibold text-slate-900"
          >
            1. Panorama de siniestralidad
          </h2>
          <p className="text-sm text-slate-600">
            Distribución en bloques de seis horas (hora ciudad) — octubre de
            2023 ({periodo}).
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500">
          Denominador: {formatInt(totalEventos)} eventos
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-medium text-slate-500">
            Total de eventos registrados
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {formatInt(totalEventos)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Octubre de 2023 (31 días)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-medium text-slate-500">Promedio diario</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {formatDecimal(promedioDiario, 1)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Eventos/día ({formatInt(totalEventos)} / 31)
          </p>
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
          <p className="text-xs font-medium text-indigo-700">
            Franja de mayor concentración
          </p>
          <p className="mt-1 text-2xl font-bold text-indigo-950">
            {bloquePico ? BLOCK_LABELS[bloquePico.inicio] : "—"}
          </p>
          <p className="mt-1 text-xs text-indigo-800">
            {bloquePico
              ? `${formatInt(bloquePico.eventos)} eventos (${formatPercent(
                  calcularPorcentaje(bloquePico.eventos, totalEventos)
                )})`
              : "—"}
          </p>
        </div>
      </div>

      <div className="mt-6 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={chartData}
            margin={{ top: 24, right: 12, left: 0, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="franja"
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
                const row = payload[0].payload as BloqueChartRow;
                return (
                  <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
                    <p className="font-semibold text-slate-900">{row.franja}</p>
                    <p className="mt-1 text-slate-700">
                      Eventos: <strong>{formatInt(row.eventos)}</strong> de{" "}
                      {formatInt(totalEventos)}
                    </p>
                    <p className="text-slate-600">
                      Participación: {formatPercent(row.porcentaje)}
                    </p>
                  </div>
                );
              }}
            />
            <Bar dataKey="eventos" radius={[6, 6, 0, 0]} maxBarSize={64}>
              {chartData.map((entry) => (
                <Cell
                  key={entry.franja}
                  fill={entry.esPico ? "#4f46e5" : "#94a3b8"}
                />
              ))}
              <LabelList
                dataKey="eventos"
                position="top"
                fill="#334155"
                fontSize={11}
                fontWeight={600}
                formatter={(value: unknown) =>
                  typeof value === "number" ? formatInt(value) : ""
                }
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
