"use client";

import { calcularPorcentaje, DatosMvp } from "@/lib/datos-schema";
import { formatInt, formatPercent } from "@/lib/format";

interface MetodologiaBannerProps {
  periodo: string;
  estado: string;
  totalEventos: number;
  escenarios: DatosMvp["escenarios"];
}

export function MetodologiaBanner({
  periodo,
  estado,
  totalEventos,
  escenarios,
}: MetodologiaBannerProps) {
  const conteo6257 = escenarios["6257"].por_radio_m["100"];
  const conteo3116 = escenarios["3116"].por_radio_m["100"];
  const min100 = Math.min(conteo6257, conteo3116);
  const max100 = Math.max(conteo6257, conteo3116);
  const pctMin = calcularPorcentaje(min100, totalEventos);
  const pctMax = calcularPorcentaje(max100, totalEventos);

  return (
    <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
            Periodo: Octubre de 2023 ({periodo})
          </span>
          <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200">
            {estado}
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          MoviDatos Medellín
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          Prototipo interno para explorar la concentración horaria de siniestros
          viales registrados y la capacidad de contexto de los sistemas de
          monitoreo de tránsito (SIMM) durante octubre de 2023.
        </p>
      </div>

      <div className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-800">
          Hallazgo principal (hipótesis a 100 m y misma hora civil)
        </p>
        <p className="mt-1.5 text-lg font-bold leading-snug text-indigo-950 sm:text-xl">
          Aproximadamente uno de cada ocho siniestros
        </p>
        <p className="mt-1 text-sm leading-relaxed text-slate-800">
          Entre{" "}
          <strong>
            {formatInt(min100)} y {formatInt(max100)}
          </strong>{" "}
          de {formatInt(totalEventos)} eventos ({formatPercent(pctMin)} a{" "}
          {formatPercent(pctMax)}) cuentan con una medición positiva cercana de
          velocidad e intensidad en la misma hora civil hipotética{" "}
          <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs font-medium text-indigo-900">
            [HH:00, HH+1:00)
          </code>{" "}
          bajo los dos CRS alternativos analizados.
        </p>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-600 sm:grid-cols-3">
        <div>
          <dt className="font-semibold text-slate-800">SIMM</dt>
          <dd>Sistema de monitoreo de tránsito de Medellín.</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-800">ARS, CCTV y FT</dt>
          <dd>
            Subsistemas de monitoreo SIMM reportados en el corte (sin expansión
            documentada en el archivo fuente).
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-800">CRS (6257 / 3116)</dt>
          <dd>
            Sistemas de referencia espacial evaluados como hipótesis
            alternativas.
          </dd>
        </div>
      </dl>
    </header>
  );
}
