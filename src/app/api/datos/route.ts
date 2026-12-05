import { NextResponse } from "next/server";
import { DatosMvpError, getDatosMvp } from "@/lib/datos-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getDatosMvp();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    if (error instanceof DatosMvpError) {
      const status = error.code === "FILE_NOT_FOUND" ? 503 : 500;
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
        },
        { status }
      );
    }

    return NextResponse.json(
      {
        error: "Error interno al cargar los datos de movilidad.",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
