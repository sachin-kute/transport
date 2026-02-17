import { Card } from "./Card";

export default function StatCard({ label, value, tone = "gray" }) {
  const toneColor = {
    gray: "text-gray-900",
    green: "text-green-600",
    red: "text-red-600",
    yellow: "text-yellow-600",
    blue: "text-blue-600",
  }[tone];

  return (
    <Card className="p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${toneColor}`}>{value}</p>
    </Card>
  );
}
