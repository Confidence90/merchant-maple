import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpRight, ArrowDownRight, Clock, CheckCircle, XCircle, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { extractApiErrors } from "@/lib/apiErrors";
import { formatDate, formatFCFA } from "@/lib/format";
import { vendorPagesApi, type WalletResponse, type WalletStage } from "@/services/vendorPagesApi";

const stageStyle: Record<WalletStage, { className: string; icon: typeof Clock }> = {
  paid_out: { className: "bg-success/10 text-success border-success/20", icon: CheckCircle },
  on_hold: { className: "bg-warning/10 text-warning border-warning/20", icon: Clock },
  pending: { className: "bg-muted text-muted-foreground border-border", icon: Clock },
  refunded: { className: "bg-destructive/10 text-destructive border-destructive/20", icon: XCircle },
  failed: { className: "bg-destructive/10 text-destructive border-destructive/20", icon: XCircle },
};

export default function Wallet() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<WalletResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    setLoading(true);
    vendorPagesApi
      .getWallet(page)
      .then(setData)
      .catch((err) =>
        toast({ title: "Portefeuille indisponible", description: extractApiErrors(err).message, variant: "destructive" }),
      )
      .finally(() => setLoading(false));
  }, [page, toast]);

  const summary = data?.summary;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Portefeuille</h1>
        <p className="text-muted-foreground">Vos gains, versements et commissions</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-md border-success/20">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Déjà versé</p>
                {loading ? <Skeleton className="h-10 w-48" /> : (
                  <p className="text-4xl font-bold text-success">{formatFCFA(summary?.available_balance)}</p>
                )}
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <ArrowUpRight className="h-6 w-6 text-success" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Total net gagné : <span className="font-semibold text-foreground">{formatFCFA(summary?.total_earnings)}</span>
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-md border-warning/20">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">En séquestre</p>
                {loading ? <Skeleton className="h-10 w-48" /> : (
                  <p className="text-4xl font-bold text-warning">{formatFCFA(summary?.pending_payouts)}</p>
                )}
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Clock className="h-6 w-6 text-warning" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Payé par l'acheteur, versé après confirmation de la livraison.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-xl">Historique des paiements</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : data?.results.length ? (
            <div className="space-y-3">
              {data.results.map((t) => {
                const style = stageStyle[t.stage];
                const Icon = style.icon;
                const isLoss = t.stage === "refunded" || t.stage === "failed";
                return (
                  <div
                    key={t.id}
                    className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${isLoss ? "bg-destructive/10" : "bg-success/10"}`}>
                        {isLoss ? <ArrowDownRight className="h-5 w-5 text-destructive" /> : <ArrowUpRight className="h-5 w-5 text-success" />}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {t.listing}{t.quantity > 1 ? ` × ${t.quantity}` : ""}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {t.order_number ? `Commande ${t.order_number} · ` : ""}{formatDate(t.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className={`text-lg font-bold ${isLoss ? "text-destructive line-through" : "text-success"}`}>
                          {formatFCFA(t.net_amount)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatFCFA(t.amount)} − {formatFCFA(t.commission)} de commission
                        </p>
                      </div>
                      <Badge variant="outline" className={style.className}>
                        <Icon className="h-3 w-3 mr-1" />
                        {t.stage_label}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">Aucun paiement pour l'instant.</p>
          )}

          {data && data.total_pages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <p className="text-sm text-muted-foreground">
                Page {data.page} sur {data.total_pages} · {data.count} paiement(s)
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Précédent</Button>
                <Button variant="outline" size="sm" disabled={page >= data.total_pages} onClick={() => setPage(page + 1)}>Suivant</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-xl">Commissions de la plateforme</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Prélevé ce mois</span>
                <span className="font-semibold text-destructive">−{formatFCFA(summary?.commission_this_month)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Prélevé au total</span>
                <span className="font-semibold text-destructive">−{formatFCFA(summary?.commission_paid)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Taux de commission</span>
                <span className="font-semibold">{summary?.commission_rate ?? 5} %</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-xl">Versements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 text-sm text-muted-foreground">
              <Info className="h-5 w-5 shrink-0 text-primary" />
              <p>
                E-Sugu vous verse automatiquement le montant net de chaque vente une fois la livraison confirmée.
                Pour modifier le compte de versement, contactez le support depuis la page Messages.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
