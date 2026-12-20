import type { NextRequest } from "next/server";
import { handleDemoRequest } from "@/demo/router";

/**
 * Sustituye al backend en la versión demo: todo lo que el frontend pide a /api/* lo
 * contesta el router de src/demo con datos ficticios, sin base de datos ni servidor aparte.
 */
async function handle(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return handleDemoRequest(request.method, `/${path.join("/")}`, request.nextUrl.searchParams);
}

export { handle as GET, handle as POST, handle as PATCH, handle as PUT, handle as DELETE };
