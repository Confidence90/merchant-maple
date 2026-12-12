import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { extractApiErrors } from "@/lib/apiErrors";
import { formatFCFA } from "@/lib/format";
import { vendorPagesApi, type SalesReport, type VendorDashboardStats } from "@/services/vendorPagesApi";

const MONTHS = 6;
const COLORS = ["hsl(var(--primary))", "hsl(var(--success))", "hsl(var(--warning))", "hsl(var(--destructive))", "hsl(var(--muted-foreground))"];
const monthLabel = (d: Date) => d.toLocaleDateString("fr-FR", { month: "short", year: "2-digit" });

/** Chiffre d'affaires des `MONTHS` derniers mois, y compris les mois sans vente. */
function monthlyRevenue(report: SalesReport | null) {
  const now = new Date();
  const months = Array.from({ length: MONTHS }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (MONTHS - 1 - i), 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, month: monthLabel(d), revenue: 0, orders: 0 };
  });
  for (const day of report?.daily_breakdown ?? []) {
    const d = new Date(day.date);
    const bucket = months.find((m) => m.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (bucket) {
      bucket.revenue += Number(day.revenue) || 0;
      bucket.orders += day.orders;
    }
  }
  return months;
}

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";")).join("\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

export default function Statistics() {
  const [stats, setStats] = useState<VendorDashboardStats | null>(null);
  const [report, setReport] = useState<SalesReport | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    Promise.all([vendorPagesApi.getDashboardStats(), vendorPagesApi.getSalesReport(MONTHS)])
      .then(([s, r]) => {
        setStats(s);
        setReport(r);
      })
      .catch((err) => toast({ title: "Statistiques indisponibles", description: extractApiErrors(err).message, variant: "destructive" }))
      .finally(() => setLoading(false));
  }, [toast]);

  const months = useMemo(() => monthlyRevenue(report), [report]);
  const categories = (stats?.category_analytics.top_selling_categories ?? [])
    .filter((c) => c.total_revenue > 0)
    .slice(0, 5)
    .map((c) => ({ name: c.category__name, value: Number(c.total_revenue) }));
  const topProducts = (report?.top_products ?? []).slice(0, 5);
  const cancelRate = stats?.orders.total ? (stats.orders.cancelled / stats.orders.total) * 100 : 0;

  const kpis = [
    { label: "Taux de conversion (30 j)", value: `${(stats?.performance.conversion_rate ?? 0).toFixed(1)} %` },
    { label: `Panier moyen (${MONTHS} mois)`, value: formatFCFA(report?.summary.average_order_value) },
    { label: "Visiteurs uniques (30 j)", value: (stats?.visitors.unique_visitors.current ?? 0).toLocaleString("fr-FR") },
    { label: "Taux d'annulation", value: `${cancelRate.toFixed(1)} %` },
  ];

  const exportCsv = () =>
    downloadCsv("statistiques-boutique.csv", [
      ["Mois", "Commandes", "Chiffre d'affaires (FCFA)"],
      ...months.map((m) => [m.month, m.orders, m.revenue]),
      [],
      ["Produit", "Unités vendues", "Chiffre d'affaires (FCFA)"],
      ...topProducts.map((p) => [p.title, p.units_sold, p.revenue]),
    ]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Statistiques</h1>
          <p className="text-muted-foreground">Analysez vos performances</p>
        </div>
        <Button variant="outline" className="gap-2" onClick={exportCsv} disabled={loading}>
          <Download className="h-4 w-4" />
          Exporter (CSV)
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="shadow-md">
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground mb-1">{kpi.label}</p>
              {loading ? <Skeleton className="h-9 w-24" /> : <p className="text-3xl font-bold text-foreground">{kpi.value}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Chiffre d'affaires par mois</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? <Skeleton className="h-[350px] w-full" /> : (
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={months}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" tickFormatter={(v: number) => v.toLocaleString("fr-FR")} width={80} />
                <Tooltip
                  formatter={(value: number, _name, item) => [`${formatFCFA(value)} · ${item.payload.orders} commande(s)`, "Ventes"]}
                  contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "var(--radius)" }}
                />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Répartition par catégorie</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-[300px] w-full" /> : categories.length ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categories} cx="50%" cy="50%" labelLine={false} outerRadius={100} dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)} %`}
                  >
                    {categories.map((c, i) => <Cell key={c.name} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatFCFA(value)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-muted-foreground py-16">Pas encore de ventes par catégorie.</p>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Top 5 produits ({MONTHS} mois)</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
            ) : topProducts.length ? (
              <div className="space-y-4">
                {topProducts.map((product, index) => (
                  <div key={product.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center font-bold text-primary">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{product.title}</p>
                        <p className="text-sm text-muted-foreground">{product.units_sold} vendu(s)</p>
                      </div>
                    </div>
                    <p className="font-bold text-success">{formatFCFA(product.revenue)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-16">Aucune vente sur la période.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
