"use client";

interface MetodologiaBannerProps {
  periodo: string;
  estado: string;
}

export function MetodologiaBanner({ periodo, estado }: MetodologiaBannerProps) {
  return (
    <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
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
            Prototipo interno para explorar la concentración horaria de
            siniestros viales registrados y la capacidad de contexto de los
            sistemas de monitoreo SIMM durante octubre de 2023.
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-800">
          Hallazgo principal (hipótesis a 100 m y misma hora civil)
        </p>
        <p className="mt-1 text-sm leading-relaxed text-slate-800">
          Aproximadamente <strong>uno de cada ocho siniestros</strong>{" "}
          (284–285 de 2.249 eventos, entre 12,6% y 12,7%) cuenta con una
          medición positiva cercana de velocidad e intensidad en la misma hora
          civil hipotética{" "}
          <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs font-medium text-indigo-900">
            [HH:00, HH+1:00)
          </code>{" "}
          bajo los dos CRS alternativos analizados (6257 y 3116).
        </p>
      </div>
    </header>
  );
}
