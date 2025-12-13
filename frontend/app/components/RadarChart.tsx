// frontend/app/components/RadarChart.tsx
"use client"

import React from "react";
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { Radar } from "react-chartjs-2";

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, Title);

type Props = {
  /** Values for the first assessment (array length should match labels) */
  first: number[];
  /** Values for the latest assessment (array length should match labels) */
  latest: number[];
  /** Optional labels to display around the radar. If omitted, defaults to skill names. */
  labels?: string[];
  /** Optional height in pixels for the chart container */
  height?: number;
};

const DEFAULT_LABELS = [
  "Ability",
  "Attitude",
  "Agility",
  "Endurance",
  "Winning Ball Back",
  "Strength",
  "Ball Control",
  "Moving Ball",
  "Spatial Awareness",
  "Tactical Knowledge",
  "Decision Making",
];

export default function RadarChart({ first, latest, labels = DEFAULT_LABELS, height = 320 }: Props) {
  const data = {
    labels,
    datasets: [
      {
        label: "First",
        data: first,
        backgroundColor: "rgba(54,162,235,0.18)",
        borderColor: "rgba(54,162,235,0.9)",
        pointBackgroundColor: "rgba(54,162,235,0.9)",
        pointBorderColor: "#fff",
        pointHoverBackgroundColor: "#fff",
        pointHoverBorderColor: "rgba(54,162,235,0.9)",
        fill: true,
      },
      {
        label: "Latest",
        data: latest,
        backgroundColor: "rgba(255,99,132,0.18)",
        borderColor: "rgba(255,99,132,0.95)",
        pointBackgroundColor: "rgba(255,99,132,0.95)",
        pointBorderColor: "#fff",
        pointHoverBackgroundColor: "#fff",
        pointHoverBorderColor: "rgba(255,99,132,0.95)",
        fill: true,
      },
    ],
  };

  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
        labels: {
          boxWidth: 12,
          boxHeight: 6,
        },
      },
      title: {
        display: false,
      },
      tooltip: {
        enabled: true,
      },
    },
    scales: {
      r: {
        beginAtZero: true,
        min: 0,
        max: 5,
        ticks: {
          stepSize: 1,
          backdropColor: "rgba(255,255,255,0.8)",
        },
        pointLabels: {
          font: {
            size: 12,
          },
        },
        grid: {
          color: "rgba(0,0,0,0.06)",
        },
        angleLines: {
          color: "rgba(0,0,0,0.06)",
        },
      },
    },
    elements: {
      line: {
        borderWidth: 2,
      },
    },
  };

  return (
    <div className="w-full bg-white rounded shadow p-3" style={{ height }}>
      <Radar data={data} options={options} />
    </div>
  );
}