import { Line } from "react-chartjs-2";
export default function LineChart({ labels, datasets }: any) {
  const data = { labels, datasets };
  return <Line data={data} />;
}