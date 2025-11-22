import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  const { code } = await params;
  try {
    // 1) Fetching link record
    const link = await prisma.link.findUnique({ where: { code } });
    if (!link) {
      return new NextResponse(
        JSON.stringify({ error: "link_record_not_found" }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
    // if clicks on the link are 0
    if (!link.clicks) {
      const payload = {
        link: {
          id: link.id,
          code: link.code,
          url: link.url,
          title: link.title,
          createdAt: link.createdAt,
        },
        stats: {
          totalClicks: link.clicks,
          lastClicked: link.lastClicked,
          byDevice: [],
          byBrowser: [],
          byOs: [],
          clicksPerDay: [],
          recentClicks: [],
        },
      };
      return new NextResponse(JSON.stringify(payload), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const linkId = link.id;
    // 2) Basic breakdown aggregations (device, browser, os)
    const [byDevice, byBrowser, byOs] = await Promise.all([
      prisma.click.groupBy({
        by: ["deviceType"],
        where: { linkId },
        _count: { id: true },
      }),
      prisma.click.groupBy({
        by: ["browserUsed"],
        where: { linkId },
        _count: { id: true },
      }),
      prisma.click.groupBy({
        by: ["os"],
        where: { linkId },
        _count: { id: true },
      }),
    ]).catch((err) => {
      return new NextResponse(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    });
    // Normalize groupBy outputs to simpler arrays of { key, count }
    const normalize = (rows, keyName) =>
      rows
        .filter((r) => r[keyName] !== null)
        .map((r) => ({ key: r[keyName], count: r._count.id }))
        .sort((a, b) => b.count - a.count);

    const deviceBreakdown = normalize(byDevice, "deviceType");
    const browserBreakdown = normalize(byBrowser, "browserUsed");
    const osBreakdown = normalize(byOs, "os");

    // 3) Time-series: clicks per day (last 30 days)
    const clicksPerDayRaw = await prisma.$queryRaw`
    SELECT date_trunc('day', "createdAt") AS day, COUNT(*)::int AS count
    FROM "Click"
    WHERE "linkId" = ${linkId}
    GROUP BY day
    ORDER BY day DESC
    LIMIT 30
  `;
    // Map results to JS-friendly format (ISO date + count)
    const clicksPerDay = clicksPerDayRaw
      .map((r) => ({
        day: new Date(r.day).toISOString().slice(0, 10), // YYYY-MM-DD
        count: Number(r.count),
      }))
      .reverse(); // reverse so it's ascending (oldest -> newest)

    // 4) Recent clicks (last 10)
    const recentClicks = await prisma.click.findMany({
      where: { linkId },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        createdAt: true,
        deviceType: true,
        browserUsed: true,
        os: true,
      },
    });

    // 5) Compose response
    const payload = {
      link: {
        id: link.id,
        code: link.code,
        url: link.url,
        title: link.title,
        createdAt: link.createdAt,
      },
      stats: {
        totalClicks: link.clicks,
        lastClicked: link.lastClicked,
        byDevice: deviceBreakdown,
        byBrowser: browserBreakdown,
        byOs: osBreakdown,
        clicksPerDay,
        recentClicks,
      },
    };
    return new NextResponse(JSON.stringify(payload), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new NextResponse(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export async function DELETE(request, { params }) {
  const { code } = await params;
  try {
    await prisma.link.delete({ where: { code } });
    return new NextResponse(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new NextResponse(JSON.stringify({ error: "not_found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }
}
