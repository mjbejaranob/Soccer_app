"use client"
import { Radar } from "react-chartjs-2";
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from "chart.js";
ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function RadarChart({ first, latest }: { first: number[], latest: number[] }) {
  const labels = ["Ability","Attitude","Agility","Endurance","Winning Ball Back","Strength","Ball Control","Moving Ball","Spatial Awareness","Tactical Knowledge","Decision Making"];
  const data = {
    labels,
    datasets: [
      { label: "First", data: first, backgroundColor: "rgba(54,162,235,0.2)", borderColor: "rgba(54,162,235,1)" },
      { label: "Latest", data: latest, backgroundColor: "rgba(255,99,132,0.2)", borderColor: "rgba(255,99,132,1)" }
    ]
  };
  return <div className="p-4 bg-white rounded shadow"><Radar data={data} /></div>;
}