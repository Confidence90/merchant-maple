import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2, Pause, Percent, Play, Plus, Tag, Trash2, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { extractApiErrors } from "@/lib/apiErrors";
import { formatDate } from "@/lib/format";
import { vendorPagesApi, type PromoCode, type PromoCodesResponse, type PromoStatus } from "@/services/vendorPagesApi";

const statusClass: Record<PromoStatus, string> = {
  active: "bg-success/10 text-success border-success/20",
  paused: "bg-warning/10 text-warning border-warning/20",
  expired: "bg-muted text-muted-foreground border-border",
  exhausted: "bg-muted text-muted-foreground border-border",
};

const FIELD_LABELS: Record<string, string> = {
  code: "Code promo",
  discount_percent: "Réduction",
  usage_limit: "Limite d'utilisation",
  expires_at: "Date d'expiration",
};

const emptyForm = { code: "", discount_percent: "", usage_limit: "", expires_at: "" };

export default function Marketing() {
  const [data, setData] = useState<PromoCodesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toDelete, setToDelete] = useState<PromoCode | null>(null);
  const { toast } = useToast();

  const load = useCallback(() => {
    setLoading(true);
    vendorPagesApi
      .getPromoCodes()
      .then(setData)
      .catch((err) => toast({ title: "Erreur", description: extractApiErrors(err).message, variant: "destructive" }))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(load, [load]);

  const update = (field: keyof typeof emptyForm, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: "" }));
  };

  const create = async () => {
    setSaving(true);
    setErrors({});
    try {
      const promo = await vendorPagesApi.createPromoCode({
        code: form.code,
        discount_percent: Number(form.discount_percent),
        usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
        expires_at: form.expires_at || null,
      });
      toast({ title: "Code créé", description: `${promo.code} : −${promo.discount_percent} %` });
      setForm(emptyForm);
      load();
    } catch (err) {
      const { message, fields } = extractApiErrors(err, FIELD_LABELS, "Création impossible");
      setErrors(fields);
      toast({ title: "Code refusé", description: <span className="whitespace-pre-line">{message}</span>, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (promo: PromoCode) => {
    setBusyId(promo.id);
    try {
      await vendorPagesApi.updatePromoCode(promo.id, { is_active: !promo.is_active });
      load();
    } catch (err) {
      toast({ title: "Erreur", description: extractApiErrors(err).message, variant: "destructive" });
    } finally {
      setBusyId(null);
    }
  };

  const remove = async () => {
    if (!toDelete) return;
    try {
      await vendorPagesApi.deletePromoCode(toDelete.id);
      toast({ title: "Code supprimé", description: toDelete.code });
      load();
    } catch (err) {
      toast({ title: "Erreur", description: extractApiErrors(err).message, variant: "destructive" });
    } finally {
      setToDelete(null);
    }
  };

  const stats = data?.stats;
  const statCards = [
    { label: "Codes actifs", value: stats ? `${stats.active} / ${stats.total}` : "—", icon: Percent, bg: "bg-primary/10", fg: "text-primary" },
    { label: "Utilisations", value: stats?.total_uses ?? "—", icon: TrendingUp, bg: "bg-success/10", fg: "text-success" },
    { label: "Remise moyenne", value: stats ? `${stats.average_discount} %` : "—", icon: Tag, bg: "bg-warning/10", fg: "text-warning" },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Marketing</h1>
        <p className="text-muted-foreground">Codes promotionnels sur vos produits</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {statCards.map(({ label, value, icon: Icon, bg, fg }) => (
          <Card key={label} className="shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-xl ${bg}`}>
                  <Icon className={`h-6 w-6 ${fg}`} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  {loading ? <Skeleton className="h-8 w-16" /> : <p className="text-2xl font-bold text-foreground">{value}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Vos codes promotionnels</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">{[0, 1].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
          ) : data?.results.length ? (
            <div className="space-y-3">
              {data.results.map((promo) => (
                <div key={promo.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Percent className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold font-mono text-foreground">{promo.code}</p>
                      <p className="text-sm text-muted-foreground">
                        {promo.times_used}{promo.usage_limit ? ` / ${promo.usage_limit}` : ""} utilisation(s)
                        {promo.expires_at ? ` · jusqu'au ${formatDate(promo.expires_at)}` : " · sans date de fin"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-lg font-bold text-primary">−{promo.discount_percent} %</p>
                    <Badge variant="outline" className={statusClass[promo.status]}>{promo.status_label}</Badge>
                    <Button
                      variant="outline" size="sm" disabled={busyId === promo.id} onClick={() => toggle(promo)}
                      aria-label={promo.is_active ? `Mettre ${promo.code} en pause` : `Réactiver ${promo.code}`}
                    >
                      {busyId === promo.id ? <Loader2 className="h-4 w-4 animate-spin" /> : promo.is_active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      <span className="ml-1">{promo.is_active ? "Pause" : "Réactiver"}</span>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setToDelete(promo)} aria-label={`Supprimer ${promo.code}`}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">Aucun code promo. Créez votre premier code ci-dessous.</p>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Créer un code promo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <Field id="promo-code" label="Code promo *" error={errors.code}>
              <Input id="promo-code" placeholder="Ex : SOLDES2027" value={form.code} onChange={(e) => update("code", e.target.value.toUpperCase())} />
            </Field>
            <Field id="discount" label="Réduction (%) *" error={errors.discount_percent}>
              <Input id="discount" type="number" min={1} max={90} placeholder="10" value={form.discount_percent} onChange={(e) => update("discount_percent", e.target.value)} />
            </Field>
            <Field id="limit" label="Limite d'utilisation (vide = illimité)" error={errors.usage_limit}>
              <Input id="limit" type="number" min={1} placeholder="100" value={form.usage_limit} onChange={(e) => update("usage_limit", e.target.value)} />
            </Field>
            <Field id="expiry" label="Dernier jour de validité (optionnel)" error={errors.expires_at}>
              <Input id="expiry" type="date" value={form.expires_at} onChange={(e) => update("expires_at", e.target.value)} />
            </Field>
          </div>
          <Button className="mt-4 gap-2" onClick={create} disabled={saving || !form.code || !form.discount_percent}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Créer le code promo
          </Button>
        </CardContent>
      </Card>

      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer le code {toDelete?.code} ?</AlertDialogTitle>
            <AlertDialogDescription>
              Le code ne pourra plus être utilisé. Pour l'arrêter temporairement, mettez-le plutôt en pause.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={remove} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
