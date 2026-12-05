import { z } from "zod";

const BLOCK_STARTS = [0, 6, 12, 18] as const;
const SUBSISTEMAS = ["ARS", "CCTV", "FT"] as const;

const EscenarioSchema = z
  .object({
    positivas: z.number().int().nonnegative(),
    por_radio_m: z.object({
      "50": z.number().int().nonnegative(),
      "100": z.number().int().nonnegative(),
      "250": z.number().int().nonnegative(),
    }),
  })
  .superRefine((escenario, ctx) => {
    if (escenario.positivas !== escenario.por_radio_m["100"]) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "El campo positivas debe coincidir exactamente con por_radio_m['100'].",
        path: ["positivas"],
      });
    }
    if (
      escenario.por_radio_m["50"] > escenario.por_radio_m["100"] ||
      escenario.por_radio_m["100"] > escenario.por_radio_m["250"]
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "Los conteos por radio deben ser monotónicos (50 m <= 100 m <= 250 m).",
        path: ["por_radio_m"],
      });
    }
  });

const BloqueHorarioSchema = z.object({
  inicio: z.union([
    z.literal(0),
    z.literal(6),
    z.literal(12),
    z.literal(18),
  ]),
  eventos: z.number().int().nonnegative(),
});

const CoberturaSimmItemSchema = z
  .object({
    subsistema: z.enum(SUBSISTEMAS),
    horas_ausentes: z.number().int().nonnegative(),
    horas_calendario: z.number().int().positive(),
  })
  .superRefine((item, ctx) => {
    if (item.horas_ausentes > item.horas_calendario) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `horas_ausentes (${item.horas_ausentes}) no puede superar horas_calendario (${item.horas_calendario}) en ${item.subsistema}.`,
        path: ["horas_ausentes"],
      });
    }
  });

export const DatosMvpRawSchema = z
  .object({
    periodo: z.literal("2023-10"),
    estado: z.string().min(1),
    total_eventos: z.number().int().positive(),
    escenarios: z.object({
      "6257": EscenarioSchema,
      "3116": EscenarioSchema,
    }),
    horas_ciudad_por_bloque: z
      .array(BloqueHorarioSchema)
      .length(BLOCK_STARTS.length),
    cobertura_simm: z.array(CoberturaSimmItemSchema).length(SUBSISTEMAS.length),
  })
  .superRefine((data, ctx) => {
    // Verificar bloques horarios sin duplicados y cobertura completa de los 4 bloques
    const inicios = data.horas_ciudad_por_bloque.map((b) => b.inicio);
    const iniciosUnicos = new Set(inicios);
    if (iniciosUnicos.size !== BLOCK_STARTS.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "No se permiten bloques horarios duplicados.",
        path: ["horas_ciudad_por_bloque"],
      });
    }

    // Verificar suma de bloques == total_eventos
    const sumaBloques = data.horas_ciudad_por_bloque.reduce(
      (acc, b) => acc + b.eventos,
      0
    );
    if (sumaBloques !== data.total_eventos) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `La suma de eventos por bloque (${sumaBloques}) no coincide con total_eventos (${data.total_eventos}).`,
        path: ["horas_ciudad_por_bloque"],
      });
    }

    // Verificar subsistemas SIMM sin duplicados
    const subsistemas = data.cobertura_simm.map((s) => s.subsistema);
    const subsistemasUnicos = new Set(subsistemas);
    if (subsistemasUnicos.size !== SUBSISTEMAS.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "No se permiten subsistemas SIMM duplicados.",
        path: ["cobertura_simm"],
      });
    }

    // Verificar límites de conteos por radio respecto a total_eventos
    for (const crs of ["6257", "3116"] as const) {
      const porRadio = data.escenarios[crs].por_radio_m;
      for (const radio of ["50", "100", "250"] as const) {
        if (porRadio[radio] > data.total_eventos) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `El conteo de cobertura (${porRadio[radio]}) en CRS ${crs} (${radio} m) supera total_eventos (${data.total_eventos}).`,
            path: ["escenarios", crs, "por_radio_m", radio],
          });
        }
      }
    }
  });

export type DatosMvp = z.infer<typeof DatosMvpRawSchema>;
export type SubsistemaSimm = (typeof SUBSISTEMAS)[number];
export type CrsId = "6257" | "3116";
export type RadioMetros = "50" | "100" | "250";
export type CoberturaSimmItem = DatosMvp["cobertura_simm"][number];
export type BloqueHorario = DatosMvp["horas_ciudad_por_bloque"][number];

/**
 * Valida el objeto JSON crudo y devuelve una copia limpia sin la sección `mapa`.
 */
export function parseDatosMvp(raw: unknown): DatosMvp {
  const parsed = DatosMvpRawSchema.parse(raw);
  return {
    periodo: parsed.periodo,
    estado: parsed.estado,
    total_eventos: parsed.total_eventos,
    escenarios: {
      "6257": {
        positivas: parsed.escenarios["6257"].positivas,
        por_radio_m: { ...parsed.escenarios["6257"].por_radio_m },
      },
      "3116": {
        positivas: parsed.escenarios["3116"].positivas,
        por_radio_m: { ...parsed.escenarios["3116"].por_radio_m },
      },
    },
    horas_ciudad_por_bloque: [...parsed.horas_ciudad_por_bloque].sort(
      (a, b) => a.inicio - b.inicio
    ),
    cobertura_simm: [...parsed.cobertura_simm],
  };
}

export function calcularDisponibilidad(
  horasAusentes: number,
  horasCalendario: number
): number {
  if (horasCalendario <= 0) {
    throw new Error("horas_calendario debe ser mayor que cero.");
  }
  return 1 - horasAusentes / horasCalendario;
}

/**
 * Calcula la disponibilidad global ponderada por horas calendario:
 * 1 - suma(horas_ausentes) / suma(horas_calendario).
 */
export function calcularDisponibilidadGlobal(items: CoberturaSimmItem[]): {
  horasAusentes: number;
  horasCalendario: number;
  disponibilidad: number;
} {
  const horasAusentes = items.reduce((acc, i) => acc + i.horas_ausentes, 0);
  const horasCalendario = items.reduce((acc, i) => acc + i.horas_calendario, 0);
  return {
    horasAusentes,
    horasCalendario,
    disponibilidad: calcularDisponibilidad(horasAusentes, horasCalendario),
  };
}

export function calcularPorcentaje(conteo: number, total: number): number {
  if (total <= 0) {
    throw new Error("El denominador debe ser mayor que cero.");
  }
  return (conteo / total) * 100;
}

export function calcularPromedioDiarioOctubre(totalEventos: number): number {
  return totalEventos / 31;
}
