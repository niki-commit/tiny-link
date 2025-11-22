import { NextResponse } from "next/server";
//made this route as /healthz was being considered as [code]
//I was confused what to do and i also made /healthz route but user can't set code as healthz
export async function GET() {
  return new NextResponse(JSON.stringify({ ok: true, version: "1.0" }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
