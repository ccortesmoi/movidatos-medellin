import { mkdtemp, rm, utimes, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  calcularDisponibilidad,
  calcularDisponibilidadGlobal,
  calcularPorcentaje,
  calcularPromedioDiarioOctubre,
  parseDatosMvp,
} from "@/lib/datos-schema";
import * as datosService from "@/lib/datos-service";
import {
  clearDatosCache,
  DatosMvpError,
  getDatosMvp,
  getDefaultDatosPath,
} from "@/lib/datos-service";
import { GET } from "@/app/api/datos/route";

const tempDirs: string[] = [];

async function createTempJsonFile(content: string): Promise<string> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "movidatos-test-"));
  tempDirs.push(dir);
  const filePath = path.join(dir, "datos_mvp.json");
  await writeFile(filePath, content, "utf-8");
  return filePath;
}

afterEach(async () => {
  vi.restoreAllMocks();
  clearDatosCache();
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await rm(dir, { recursive: true, force: true });
    }
  }
});

describe("Validación y coherencia de datos_mvp.json", () => {
  it("valida el archivo real, excluye mapa y verifica conteos exactos", async () => {
    const datos = await getDatosMvp(getDefaultDatosPath());

    expect(datos.periodo).toBe("2023-10");
    expect(datos.total_eventos).toBe(2249);
    expect("mapa" in datos).toBe(false);

    const sumaBloques = datos.horas_ciudad_por_bloque.reduce(
      (acc, b) => acc + b.eventos,
      0
    );
    expect(sumaBloques).toBe(2249);
    expect(datos.horas_ciudad_por_bloque.map((b) => b.inicio)).toEqual([
      0, 6, 12, 18,
    ]);

    expect(datos.escenarios["6257"].por_radio_m).toEqual({
      "50": 118,
      "100": 284,
      "250": 797,
    });
    expect(datos.escenarios["3116"].por_radio_m).toEqual({
      "50": 116,
      "100": 285,
      "250": 805,
    });
  });

  it("calcula indicadores derivados desde conteos y disponibilidad global ponderada", async () => {
    const datos = await getDatosMvp(getDefaultDatosPath());

    expect(calcularPromedioDiarioOctubre(datos.total_eventos)).toBeCloseTo(
      2249 / 31,
      6
    );
    expect(calcularPorcentaje(284, 2249)).toBeCloseTo((284 / 2249) * 100, 6);

    const ars = datos.cobertura_simm.find((s) => s.subsistema === "ARS")!;
    expect(
      calcularDisponibilidad(ars.horas_ausentes, ars.horas_calendario)
    ).toBeCloseTo(1 - 6030 / 308016, 8);

    const global = calcularDisponibilidadGlobal(datos.cobertura_simm);
    expect(global.horasAusentes).toBe(6030 + 2961 + 3184);
    expect(global.horasCalendario).toBe(308016 + 194928 + 27528);
    expect(global.disponibilidad).toBeCloseTo(
      1 - (6030 + 2961 + 3184) / (308016 + 194928 + 27528),
      8
    );
  });

  it("rechaza archivo ausente o JSON malformado", async () => {
    await expect(
      getDatosMvp(path.join(os.tmpdir(), "no-existe-movidatos.json"))
    ).rejects.toMatchObject({
      code: "FILE_NOT_FOUND",
    } satisfies Partial<DatosMvpError>);

    const badJsonPath = await createTempJsonFile("{ invalido");
    await expect(getDatosMvp(badJsonPath)).rejects.toMatchObject({
      code: "INVALID_JSON",
    } satisfies Partial<DatosMvpError>);
  });

  it("rechaza bloques duplicados, subsistemas duplicados y suma inconsistente", async () => {
    const base = await getDatosMvp(getDefaultDatosPath());

    const dupBlock = structuredClone(base);
    dupBlock.horas_ciudad_por_bloque[1].inicio = 0;
    expect(() => parseDatosMvp(dupBlock)).toThrow();

    const badSum = structuredClone(base);
    badSum.horas_ciudad_por_bloque[0].eventos += 1;
    expect(() => parseDatosMvp(badSum)).toThrow();

    const dupSub = structuredClone(base);
    dupSub.cobertura_simm[1].subsistema = "ARS";
    expect(() => parseDatosMvp(dupSub)).toThrow();
  });

  it("rechaza discrepancia entre positivas y por_radio_m['100'] o radios no monotónicos", async () => {
    const base = await getDatosMvp(getDefaultDatosPath());

    const badPositivas = structuredClone(base);
    badPositivas.escenarios["6257"].positivas = 285;
    expect(() => parseDatosMvp(badPositivas)).toThrow();

    const badMonotonic = structuredClone(base);
    badMonotonic.escenarios["3116"].por_radio_m["50"] = 300;
    expect(() => parseDatosMvp(badMonotonic)).toThrow();
  });

  it("rechaza denominadores SIMM inválidos", async () => {
    const base = await getDatosMvp(getDefaultDatosPath());

    const zeroCal = structuredClone(base);
    zeroCal.cobertura_simm[0].horas_calendario = 0;
    expect(() => parseDatosMvp(zeroCal)).toThrow();

    const ausentesMayores = structuredClone(base);
    ausentesMayores.cobertura_simm[2].horas_ausentes =
      ausentesMayores.cobertura_simm[2].horas_calendario + 1;
    expect(() => parseDatosMvp(ausentesMayores)).toThrow();
  });

  it("invalida la caché cuando cambia el archivo en disco y limpia caché en error", async () => {
    const base = await getDatosMvp(getDefaultDatosPath());
    const tempPath = await createTempJsonFile(JSON.stringify(base));

    const first = await getDatosMvp(tempPath);
    expect(first.estado).toBe(base.estado);

    const updated = structuredClone(base);
    updated.estado = "estado actualizado en caché";
    await writeFile(tempPath, JSON.stringify(updated), "utf-8");
    const futureTime = new Date(Date.now() + 5000);
    await utimes(tempPath, futureTime, futureTime);

    const second = await getDatosMvp(tempPath);
    expect(second.estado).toBe("estado actualizado en caché");

    await writeFile(tempPath, "{ roto", "utf-8");
    const futureTime2 = new Date(Date.now() + 10000);
    await utimes(tempPath, futureTime2, futureTime2);
    await expect(getDatosMvp(tempPath)).rejects.toMatchObject({
      code: "INVALID_JSON",
    });
  });
});

describe("Endpoint GET /api/datos", () => {
  it("responde 200 con datos validados y sin propiedad mapa", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body.periodo).toBe("2023-10");
    expect(body.total_eventos).toBe(2249);
    expect("mapa" in body).toBe(false);
  });

  it("responde 503 cuando falta el archivo de datos", async () => {
    vi.spyOn(datosService, "getDatosMvp").mockRejectedValueOnce(
      new DatosMvpError("No se encontró el archivo local de datos.", "FILE_NOT_FOUND")
    );
    const response = await GET();
    expect(response.status).toBe(503);
    const body = (await response.json()) as { error: string; code: string };
    expect(body.code).toBe("FILE_NOT_FOUND");
    expect(body.error).toContain("No se encontró");
  });

  it("responde 500 cuando el JSON es inválido o falla la validación", async () => {
    vi.spyOn(datosService, "getDatosMvp").mockRejectedValueOnce(
      new DatosMvpError("El archivo de datos no contiene un JSON válido.", "INVALID_JSON")
    );
    const response = await GET();
    expect(response.status).toBe(500);
    const body = (await response.json()) as { error: string; code: string };
    expect(body.code).toBe("INVALID_JSON");
  });
});
