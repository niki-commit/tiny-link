// components/LinksTable.client.jsx
"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

export default function LinksTable({ initialLinks = [] }) {
  const router = useRouter();
  const [links, setLinks] = useState(initialLinks || []);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/links");
      if (res.ok) {
        const data = await res.json();
        setLinks(data || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLinks(initialLinks || []);
  }, [initialLinks]);

  // Listen for new-link event and refresh
  useEffect(() => {
    function onCreated() {
      refresh();
    }
    window.addEventListener("tinylink:created", onCreated);
    return () => window.removeEventListener("tinylink:created", onCreated);
  }, [refresh]);

  async function handleDelete(code) {
    if (!confirm(`Delete ${code}? This is permanent.`)) return;
    try {
      const res = await fetch(`/api/links/${code}`, { method: "DELETE" });
      if (res.ok) {
        setLinks((prev) => prev.filter((l) => l.code !== code));
      } else {
        alert("Delete failed");
      }
    } catch (e) {
      alert("Network error");
    }
  }

  function copyShort(code) {
    const short = `${window.location.origin}/${code}`;
    navigator.clipboard.writeText(short);
  }

  // Navigate to stats page
  function openStatsPage(code) {
    router.push(`/code/${code}`);
  }

  const filtered = links.filter((l) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      (l.code && l.code.toLowerCase().includes(q)) ||
      (l.url && l.url.toLowerCase().includes(q)) ||
      (l.title && l.title.toLowerCase().includes(q))
    );
  });

  return (
    <div>
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <input
            placeholder="Search by code, url or title"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="border border-slate-200 rounded px-3 py-2 w-64 text-black"
          />
          <button
            onClick={refresh}
            className="text-sm text-slate-600 border-2 p-1 rounded hover:cursor-pointer"
          >
            Refresh
          </button>
        </div>
        <div className="text-md text-slate-500">
          Total links: {links.length}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-auto min-w-[720px] ">
          <thead className="bg-slate-100 text-left text-black">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Target URL</th>
              <th className="px-3 py-3">Total Clicks</th>
              <th className="px-4 py-3">Last Clicked Time</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="p-6" colSpan={6}>
                  Loading...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td className="p-6 text-black text-center" colSpan={6}>
                  No links found.
                </td>
              </tr>
            ) : (
              filtered.map((link) => (
                <tr key={link.id} className="border-t">
                  <td className="px-4 py-3 align-top">
                    <div className="flex items-center gap-2">
                      <a
                        className="text-blue-600 font-medium"
                        href={`/${link.code}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {link.code}
                      </a>
                      <button
                        onClick={() => copyShort(link.code)}
                        className="text-xs text-slate-500 border p-0.5 rounded hover:bg-slate-200 hover:cursor-pointer"
                      >
                        Copy
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 align-top text-black">
                    {link.title.length > 60
                      ? link.title.slice(0, 60) + "..."
                      : link.title}
                  </td>
                  <td className="px-4 py-3 align-top">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-700"
                    >
                      {link.url.length > 60
                        ? link.url.slice(0, 60) + "..."
                        : link.url}
                    </a>
                  </td>
                  <td className="px-4 py-3 align-top text-black">
                    {link.clicks}
                  </td>
                  <td className="px-4 py-3 align-top text-black">
                    {link.lastClicked
                      ? new Date(link.lastClicked).toLocaleString()
                      : "—"}
                  </td>
                  <td className="px-4 py-3 align-top">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openStatsPage(link.code)}
                        className="text-sm px-3 py-1 border rounded text-black hover:cursor-pointer"
                      >
                        Stats
                      </button>
                      <button
                        onClick={() => handleDelete(link.code)}
                        className="text-sm px-3 py-1 border rounded text-red-600 hover:cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
