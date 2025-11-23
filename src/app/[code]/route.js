import prisma from "@/lib/prisma";
import { parseUA } from "@/lib/uaParser";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  const { code } = await params;
  if (code === "healthz") {
    return new NextResponse(JSON.stringify({ ok: true, version: "1.0" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  let link;
  try {
    link = await prisma.link.findUnique({ where: { code } });
    if (!link) {
      return new NextResponse("URL Not Found", { status: 404 });
    }
  } catch (err) {
    return new NextResponse(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  const uaString = request.headers.get("user-agent") || "";
  const { deviceType, browserUsed, os } = parseUA(uaString);

  try {
    // Insert click and increment link atomically
    await prisma.$transaction([
      prisma.click.create({
        data: {
          linkId: link.id,
          deviceType,
          browserUsed,
          os,
        },
      }),
      prisma.link.update({
        where: { id: link.id },
        data: { clicks: { increment: 1 }, lastClicked: new Date() },
      }),
    ]);
  } catch (error) {
    return new NextResponse(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  // 302 redirect
  return NextResponse.redirect(link.url, 302);
}
