"use client";
import React from "react";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from "chart.js";

// Register chart.js components
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

function buildPieData(items) {
  // items: [{ key, count }, ...]
  const labels = items.map((i) => i.key);
  const data = items.map((i) => i.count);
  const background = labels.map((_, idx) => getColor(idx));
  return { labels, datasets: [{ data, backgroundColor: background }] };
}

function buildBarData(clicksByDay) {
  // clicksByDay: [{ day: 'YYYY-MM-DD', count }, ...] (ascending)
  const labels = clicksByDay.map((r) => r.day);
  const data = clicksByDay.map((r) => r.count);
  return {
    labels,
    datasets: [
      {
        label: "Clicks",
        data,
        backgroundColor: labels.map((_, i) => getColor(i)),
      },
    ],
  };
}

function getColor(i) {
  const palette = [
    "#4F46E5",
    "#10B981",
    "#F59E0B",
    "#EF4444",
    "#8B5CF6",
    "#06B6D4",
    "#F97316",
    "#84CC16",
    "#EC4899",
    "#3B82F6",
  ];
  return palette[i % palette.length];
}

export default function StatsCharts({ stats }) {
  const {
    byDevice = [],
    byBrowser = [],
    byOs = [],
    clicksByDay = [],
  } = stats || {};

  const deviceData = buildPieData(byDevice);
  const browserData = buildPieData(byBrowser.slice(0, 8)); // limit to top 8 for readability
  const osData = buildPieData(byOs.slice(0, 8));
  const barData = buildBarData(clicksByDay);

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div>
        <h4 className="text-sm font-medium mb-2">By Device</h4>
        {byDevice.length === 0 ? (
          <div className="text-sm text-slate-400">No data</div>
        ) : (
          <Pie data={deviceData} />
        )}
      </div>

      <div>
        <h4 className="text-sm font-medium mb-2">By Browser</h4>
        {byBrowser.length === 0 ? (
          <div className="text-sm text-slate-400">No data</div>
        ) : (
          <Pie data={browserData} />
        )}
      </div>

      <div>
        <h4 className="text-sm font-medium mb-2">By OS</h4>
        {byOs.length === 0 ? (
          <div className="text-sm text-slate-400">No data</div>
        ) : (
          <Pie data={osData} />
        )}
      </div>

      <div>
        <h4 className="text-sm font-medium mb-2">Clicks (last 30 days)</h4>
        {clicksByDay.length === 0 ? (
          <div className="text-sm text-slate-400">No timeseries data</div>
        ) : (
          <div style={{ maxHeight: 320 }}>
            <Bar
              data={barData}
              options={{
                responsive: true,
                plugins: {
                  legend: { display: false },
                  title: { display: false },
                },
                scales: { x: { ticks: { maxRotation: 45, minRotation: 0 } } },
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
