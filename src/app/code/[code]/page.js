import React from "react";
import { notFound } from "next/navigation";
import StatsCharts from "@/components/StatsCharts";
import Link from "next/link";

export default async function CodeStatsPage({ params }) {
  const { code } = (await params) || {};
  if (!code) return notFound();

  // Build the internal API URL. Make sure NEXT_PUBLIC_BASE_URL is set in .env for production
  const base =
    process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "") ||
    `http://localhost:${process.env.PORT || 3000}`;
  const apiUrl = `${base}/api/links/${encodeURIComponent(code)}`;

  // Fetch from the API endpoint (no caching so stats are fresh)
  const res = await fetch(apiUrl, { cache: "no-store" });
  if (!res.ok) {
    // Return 404 if not found
    return notFound();
  }
  const payload = await res.json();
  if (!payload || !payload.link || !payload.stats) return notFound();

  // Ensure dates are serializable strings (they already are from the API, but normalize)
  const link = {
    ...payload.link,
    createdAt: payload.link.createdAt || null,
  };

  const stats = {
    totalClicks: payload.stats.totalClicks ?? 0,
    lastClicked: payload.stats.lastClicked ?? null,
    byDevice: payload.stats.byDevice ?? [],
    byBrowser: payload.stats.byBrowser ?? [],
    byOs: payload.stats.byOs ?? [],
    clicksByDay: payload.stats.clicksPerDay ?? [],
    recentClicks: payload.stats.recentClicks ?? [],
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded shadow">
        <header className="mb-4">
          <h1 className="text-2xl font-bold">Stats of code — {link.code}</h1>
          <div className="text-sm text-slate-600">
            Title: {link.title || link.url}
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3 bg-slate-50 rounded">
              <div className="text-sm text-slate-500">Total Clicks</div>
              <div className="text-2xl font-bold">{stats.totalClicks}</div>
            </div>
            <div className="p-3 bg-slate-50 rounded">
              <div className="text-sm text-slate-500">Last Clicked</div>
              <div className="text-lg">
                {stats.lastClicked
                  ? new Date(stats.lastClicked).toLocaleString()
                  : "—"}
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded">
              <div className="text-sm text-slate-500">Created</div>
              <div className="text-lg">
                {link.createdAt
                  ? new Date(link.createdAt).toLocaleString()
                  : "—"}
              </div>
            </div>
          </div>

          {/* Charts component (client) */}
          <div className="bg-white p-4 rounded shadow">
            <StatsCharts stats={stats} />
          </div>

          {/* Recent clicks table (server-rendered) */}
          <section>
            <h3 className="text-sm font-medium mb-2">Recent Clicks</h3>
            {stats.recentClicks.length === 0 ? (
              <div className="text-sm text-slate-400">No recent clicks</div>
            ) : (
              <ul className="mt-2 text-sm">
                {stats.recentClicks.map((c) => (
                  <li key={c.id} className="py-1 border-b">
                    {new Date(c.createdAt).toLocaleString()} —{" "}
                    {c.deviceType || "—"} / {c.browserUsed || "—"} /{" "}
                    {c.os || "—"}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="mt-6 flex gap-3">
            <a
              href={`/${link.code}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 border rounded text-blue-600"
            >
              Open Short URL
            </a>
            <Link href="/" className="px-3 py-2 border rounded">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
