// src/components/dashboard/RevenueChart.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { vendorApi } from "@/services/vendorApi";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface RevenuePoint {
  date: string;
  revenue: number;
}

const DAY_LABELS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

/** Revenus des 7 derniers jours, tirés de charts.revenue_trend (/users/vendor/stats/). */
export function RevenueChart() {
  const [data, setData] = useState<{ name: string; revenue: number }[]>([]);

  useEffect(() => {
    vendorApi
      .getDetailedStats()
      .then((stats) => {
        const trend: RevenuePoint[] = stats?.charts?.revenue_trend || [];
        setData(
          trend.slice(-7).map((point) => ({
            name: DAY_LABELS[new Date(point.date).getDay()],
            revenue: Math.round(Number(point.revenue) || 0),
          })),
        );
      })
      .catch((err) => console.error("Erreur lors du chargement des revenus:", err));
  }, []);

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-xl">Revenus des 7 derniers jours</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
            <YAxis stroke="hsl(var(--muted-foreground))" />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
              formatter={(value) => [`${value} XOF`, 'Revenue']}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="hsl(var(--primary))"
              strokeWidth={3}
              dot={{ fill: "hsl(var(--primary))", r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}