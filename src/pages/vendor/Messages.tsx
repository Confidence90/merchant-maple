import { useCallback, useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, MessageSquare, Plus, RefreshCw, Search, Send, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { extractApiErrors } from "@/lib/apiErrors";
import { formatDateTime } from "@/lib/format";
import { discussionService, type CurrentUser, type Discussion } from "@/services/discussionService";

/** Le vendeur échange uniquement avec le support d'E-Sugu (règle du backend). */
const supportName = (d: Discussion) =>
  d.other_participant?.is_staff || d.other_participant?.is_superuser ? "Support E-Sugu" : d.other_participant?.username || "Utilisateur";

export default function Messages() {
  const [me, setMe] = useState<CurrentUser | null>(null);
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [selected, setSelected] = useState<Discussion | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [newContent, setNewContent] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const showError = useCallback(
    (title: string, err: unknown) => toast({ title, description: extractApiErrors(err).message, variant: "destructive" }),
    [toast],
  );

  const openDiscussion = useCallback(
    async (id: number) => {
      try {
        setSelected(await discussionService.getDiscussion(id)); // marque aussi les messages comme lus
      } catch (err) {
        showError("Conversation indisponible", err);
      }
    },
    [showError],
  );

  const loadDiscussions = useCallback(
    async (selectId?: number) => {
      try {
        const { results } = await discussionService.getDiscussions();
        setDiscussions(results);
        const target = selectId ?? results[0]?.id;
        if (target) await openDiscussion(target);
      } catch (err) {
        showError("Messages indisponibles", err);
      } finally {
        setLoading(false);
      }
    },
    [openDiscussion, showError],
  );

  useEffect(() => {
    discussionService.getMe().then(setMe).catch(() => setMe(null));
    loadDiscussions();
  }, [loadDiscussions]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selected?.messages.length]);

  const send = async () => {
    if (!draft.trim() || !selected) return;
    setSending(true);
    try {
      await discussionService.sendMessage({ discussion_id: selected.id, content: draft.trim() });
      setDraft("");
      await loadDiscussions(selected.id);
    } catch (err) {
      showError("Message non envoyé", err);
    } finally {
      setSending(false);
    }
  };

  const contactSupport = async () => {
    if (!newContent.trim()) return;
    setSending(true);
    try {
      const sent = await discussionService.contactSupport(newContent.trim(), newSubject.trim() || undefined);
      setComposerOpen(false);
      setNewSubject("");
      setNewContent("");
      toast({ title: "Message envoyé", description: "Le support vous répondra ici." });
      await loadDiscussions(sent.discussion_id);
    } catch (err) {
      showError("Message non envoyé", err);
    } finally {
      setSending(false);
    }
  };

  const filtered = discussions.filter((d) => {
    const term = search.toLowerCase();
    return !term || [d.title, d.last_message?.content, supportName(d)].some((v) => v?.toLowerCase().includes(term));
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Messages</h1>
          <p className="text-muted-foreground">Échangez avec le support d'E-Sugu</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => loadDiscussions(selected?.id)} aria-label="Actualiser">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button className="gap-2" onClick={() => setComposerOpen(true)}>
            <Plus className="h-4 w-4" /> Contacter le support
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 lg:h-[calc(100vh-220px)]">
        <Card className="shadow-md lg:col-span-1">
          <CardContent className="p-4 h-full flex flex-col">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input placeholder="Rechercher une conversation…" className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {loading ? (
                [0, 1, 2].map((i) => <Skeleton key={i} className="h-16 w-full" />)
              ) : filtered.length === 0 ? (
                <div className="text-center text-muted-foreground py-8 space-y-3">
                  <p>{discussions.length ? "Aucune conversation trouvée" : "Aucune conversation pour l'instant"}</p>
                  {!discussions.length && (
                    <Button variant="outline" size="sm" onClick={() => setComposerOpen(true)}>Écrire au support</Button>
                  )}
                </div>
              ) : (
                filtered.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => openDiscussion(d.id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selected?.id === d.id ? "bg-primary/10 border border-primary/20" : d.unread_count > 0 ? "bg-primary/5 hover:bg-primary/10" : "hover:bg-muted"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar>
                        <AvatarFallback className="bg-primary/10 text-primary"><Shield className="h-4 w-4" /></AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className="font-semibold text-sm truncate">{d.title || supportName(d)}</p>
                          {d.unread_count > 0 && (
                            <span className="h-5 min-w-5 px-1 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                              {d.unread_count}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{d.last_message?.content || "Aucun message"}</p>
                        <p className="text-xs text-muted-foreground mt-1">{formatDateTime(d.last_message?.created_at ?? d.updated_at)}</p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md lg:col-span-2">
          <CardContent className="p-6 h-full flex flex-col">
            {selected ? (
              <>
                <div className="flex items-center gap-3 pb-4 border-b mb-4">
                  <Avatar>
                    <AvatarFallback className="bg-primary/10 text-primary"><Shield className="h-4 w-4" /></AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{supportName(selected)}</p>
                    <p className="text-xs text-muted-foreground">{selected.title}</p>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto mb-4 space-y-4 min-h-[240px]">
                  {selected.messages.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">Aucun message dans cette conversation.</p>
                  ) : (
                    selected.messages.map((m) => {
                      const mine = me ? m.sender.id === me.id : !m.sender.is_staff && !m.sender.is_superuser;
                      return (
                        <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                          <div className={`rounded-lg p-3 max-w-[80%] ${mine ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                            {!mine && <p className="text-xs font-semibold mb-1">Support E-Sugu</p>}
                            <p className="text-sm whitespace-pre-line">{m.content}</p>
                            <p className={`text-xs mt-1 ${mine ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                              {formatDateTime(m.created_at)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={endRef} />
                </div>

                <div className="flex gap-2">
                  <Textarea
                    placeholder="Écrivez votre message… (Entrée pour envoyer, Maj+Entrée pour aller à la ligne)"
                    className="resize-none"
                    rows={2}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        send();
                      }
                    }}
                  />
                  <Button onClick={send} disabled={sending || !draft.trim()} className="self-end" aria-label="Envoyer">
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-muted-foreground gap-3 py-16">
                <MessageSquare className="h-12 w-12" />
                <p className="font-semibold text-foreground">Aucune conversation sélectionnée</p>
                <p>Une question sur une commande, un paiement ou votre boutique ? Écrivez au support.</p>
                <Button onClick={() => setComposerOpen(true)}>Contacter le support</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={composerOpen} onOpenChange={setComposerOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contacter le support</DialogTitle>
            <DialogDescription>Notre équipe vous répondra dans cette page Messages.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="support-subject">Sujet (optionnel)</Label>
              <Input id="support-subject" placeholder="Ex : Question sur un versement" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="support-content">Message *</Label>
              <Textarea id="support-content" rows={5} value={newContent} onChange={(e) => setNewContent(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setComposerOpen(false)}>Annuler</Button>
            <Button onClick={contactSupport} disabled={sending || !newContent.trim()} className="gap-2">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Envoyer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
