import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { ZodError } from "zod";
import { DatosMvp, parseDatosMvp } from "./datos-schema";

interface CacheEntry {
  mtimeMs: number;
  data: DatosMvp;
}

const cachePorRuta = new Map<string, CacheEntry>();

export class DatosMvpError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "FILE_NOT_FOUND"
      | "INVALID_JSON"
      | "VALIDATION_ERROR"
      | "READ_ERROR"
  ) {
    super(message);
    this.name = "DatosMvpError";
  }
}

export function getDefaultDatosPath(): string {
  return path.join(process.cwd(), "data", "datos_mvp.json");
}

export function clearDatosCache(): void {
  cachePorRuta.clear();
}

export async function getDatosMvp(
  filePath: string = getDefaultDatosPath()
): Promise<DatosMvp> {
  let fileStat;
  try {
    fileStat = await stat(/*turbopackIgnore: true*/ filePath);
  } catch {
    cachePorRuta.delete(filePath);
    throw new DatosMvpError(
      "No se encontró el archivo local de datos.",
      "FILE_NOT_FOUND"
    );
  }

  const cached = cachePorRuta.get(filePath);
  if (cached && cached.mtimeMs === fileStat.mtimeMs) {
    return cached.data;
  }

  let rawText: string;
  try {
    rawText = await readFile(/*turbopackIgnore: true*/ filePath, "utf-8");
  } catch {
    cachePorRuta.delete(filePath);
    throw new DatosMvpError(
      "No fue posible leer el archivo local de datos.",
      "READ_ERROR"
    );
  }

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(rawText);
  } catch {
    cachePorRuta.delete(filePath);
    throw new DatosMvpError(
      "El archivo de datos no contiene un JSON válido.",
      "INVALID_JSON"
    );
  }

  try {
    const validated = parseDatosMvp(rawJson);
    cachePorRuta.set(filePath, {
      mtimeMs: fileStat.mtimeMs,
      data: validated,
    });
    return validated;
  } catch (err) {
    cachePorRuta.delete(filePath);
    if (err instanceof ZodError) {
      const detalle = err.issues
        .map((issue) => `${issue.path.join(".") || "raiz"}: ${issue.message}`)
        .join("; ");
      throw new DatosMvpError(
        `Los datos no cumplen el esquema o coherencia requerida: ${detalle}`,
        "VALIDATION_ERROR"
      );
    }
    throw new DatosMvpError(
      "Error inesperado al validar los datos.",
      "VALIDATION_ERROR"
    );
  }
}
