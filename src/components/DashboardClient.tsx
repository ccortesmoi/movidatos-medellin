"use client";

import { useCallback, useEffect, useState } from "react";
import { DatosMvp } from "@/lib/datos-schema";
import { CoberturaSection } from "./CoberturaSection";
import { MetodologiaBanner } from "./MetodologiaBanner";
import { MonitoreoSection } from "./MonitoreoSection";
import { PanoramaSection } from "./PanoramaSection";

type FetchState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: DatosMvp };

async function fetchDatos(signal?: AbortSignal): Promise<FetchState> {
  try {
    const response = await fetch("/api/datos", {
      cache: "no-store",
      signal,
    });
    const payload = (await response.json()) as DatosMvp | { error?: string };

    if (!response.ok) {
      const errorMsg =
        "error" in payload && typeof payload.error === "string"
          ? payload.error
          : `Error ${response.status} al consultar /api/datos.`;
      return { status: "error", message: errorMsg };
    }

    return { status: "success", data: payload as DatosMvp };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return { status: "loading" };
    }
    return {
      status: "error",
      message: "No fue posible conectar con el servicio local /api/datos.",
    };
  }
}

export function DashboardClient() {
  const [state, setState] = useState<FetchState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    void fetchDatos(controller.signal).then((nextState) => {
      if (active) setState(nextState);
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const handleRetry = useCallback(() => {
    setState({ status: "loading" });
    void fetchDatos().then(setState);
  }, []);

  if (state.status === "loading") {
    return (
      <div className="space-y-6" aria-busy="true" aria-live="polite">
        <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
        <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
        <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-950 shadow-sm"
      >
        <h2 className="text-lg font-semibold">
          No se pudieron cargar los datos de MoviDatos Medellín
        </h2>
        <p className="mt-2 text-sm text-rose-800">{state.message}</p>
        <button
          type="button"
          onClick={handleRetry}
          className="mt-4 rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-800"
        >
          Reintentar
        </button>
      </div>
    );
  }

  const { data } = state;

  return (
    <div className="space-y-6">
      <MetodologiaBanner
        periodo={data.periodo}
        estado={data.estado}
        totalEventos={data.total_eventos}
        escenarios={data.escenarios}
      />

      <PanoramaSection
        periodo={data.periodo}
        totalEventos={data.total_eventos}
        bloques={data.horas_ciudad_por_bloque}
      />

      <MonitoreoSection coberturaSimm={data.cobertura_simm} />

      <CoberturaSection
        totalEventos={data.total_eventos}
        escenarios={data.escenarios}
      />

      <footer className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-xs text-slate-500">
        MoviDatos Medellín — Prototipo interno de uso local. Periodo analizado:
        octubre de 2023 ({data.periodo}). Licencias de fuentes pendientes;
        prohibida la publicación o despliegue externo sin autorización.
      </footer>
    </div>
  );
}
