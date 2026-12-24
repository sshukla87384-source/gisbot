"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Badge, Button, Card, Input, Label } from "@/components/ui";
import { useToast } from "@/components/toast";
import { apiData } from "@/lib/api";
import { errorMessage } from "@/lib/utils";

/**
 * 🏪 Reseller sign-ups for the reseller website — approve / reject applications,
 * make invite links (approve instantly) and set the rules. The bot has the same
 * screen under 👥 Users → 🏪 Reseller sign-ups; both act on the same data.
 */
interface App {
  id: string; status: "PENDING" | "APPROVED" | "REJECTED"; name: string; business: string | null; channels: string; links: string | null;
  volume: string | null; country: string | null; contact: string | null; inviteCode: string | null; note: string | null;
  reviewedBy: string | null; reviewedAt: string | null; createdAt: string;
  user: { email: string | null; telegramId: string | null; telegramHandle: string | null; firstName: string | null } | null;
}
interface Invite { id: string; code: string; label: string | null; maxUses: number; uses: number; expiresAt: string | null; url: string | null }
interface Gate { required: boolean; grandfather: boolean }

export default function ResellersPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [tab, setTab] = useState<"PENDING" | "APPROVED" | "REJECTED">("PENDING");
  const [inv, setInv] = useState({ label: "", maxUses: "1", days: "14" });

  const apps = useQuery({ queryKey: ["rsapps", tab], queryFn: () => apiData<App[]>("/reseller-apps", { query: { status: tab } }) });
  const invites = useQuery({ queryKey: ["rsinv"], queryFn: () => apiData<Invite[]>("/reseller-invites") });
  const gate = useQuery({ queryKey: ["rsgate"], queryFn: () => apiData<Gate>("/reseller-apps/gate") });
  const refresh = () => { void qc.invalidateQueries({ queryKey: ["rsapps"] }); void qc.invalidateQueries({ queryKey: ["rsinv"] }); void qc.invalidateQueries({ queryKey: ["rsgate"] }); };

  const act = useMutation({
    mutationFn: (v: { id: string; what: "approve" | "reject" | "withdraw"; note?: string }) =>
      apiData(`/reseller-apps/${v.id}/${v.what}`, { method: "POST", body: v.what === "reject" ? { note: v.note ?? "" } : {} }),
    onSuccess: (_d, v) => { toast(v.what === "approve" ? "Approved — they've been notified" : v.what === "reject" ? "Rejected — they've been told" : "Access withdrawn"); refresh(); },
    onError: (e) => toast(errorMessage(e), "error"),
  });
  const mkInvite = useMutation({
    mutationFn: () => apiData<Invite>("/reseller-invites", { method: "POST", body: { label: inv.label || undefined, maxUses: Number(inv.maxUses) || 1, days: inv.days ? Number(inv.days) : null } }),
    onSuccess: (i) => { if (i.url) void navigator.clipboard?.writeText(i.url).catch(() => undefined); toast(i.url ? "Invite link created and copied" : "Invite created (set SHOP_DOMAIN to get a link)"); refresh(); },
    onError: (e) => toast(errorMessage(e), "error"),
  });
  const rmInvite = useMutation({ mutationFn: (id: string) => apiData(`/reseller-invites/${id}`, { method: "DELETE" }), onSuccess: refresh });
  const setGate = useMutation({ mutationFn: (g: Partial<Gate>) => apiData<Gate>("/reseller-apps/gate", { method: "PATCH", body: g }), onSuccess: refresh });

  const who = (a: App) => [a.user?.telegramHandle ? `@${a.user.telegramHandle}` : null, a.user?.email, a.user?.telegramId ? `tg ${a.user.telegramId}` : null].filter(Boolean).join(" · ");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">🏪 Reseller sign-ups</h1>
        <p className="text-sm text-slate-500">Who may buy, top up and make API keys on the reseller website. The bot is not affected.</p>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant={gate.data?.required ? "primary" : "secondary"} onClick={() => setGate.mutate({ required: !gate.data?.required })}>
            {gate.data?.required ? "🔒 Approval required: ON" : "🔓 Approval required: OFF"}
          </Button>
          <Button variant="secondary" onClick={() => setGate.mutate({ grandfather: !gate.data?.grandfather })}>
            {gate.data?.grandfather ? "👥 Past buyers auto-approved: ON" : "👥 Past buyers auto-approved: OFF"}
          </Button>
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">🔗 Invite links <span className="text-sm font-normal text-slate-500">— whoever signs up with one is approved instantly</span></h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <div><Label>Label</Label><Input value={inv.label} onChange={(e) => setInv({ ...inv, label: e.target.value })} placeholder="e.g. Rahul's group" /></div>
          <div><Label>Uses</Label><Input value={inv.maxUses} inputMode="numeric" onChange={(e) => setInv({ ...inv, maxUses: e.target.value })} /></div>
          <div><Label>Valid for (days, empty = no end)</Label><Input value={inv.days} inputMode="numeric" onChange={(e) => setInv({ ...inv, days: e.target.value })} /></div>
          <div className="flex items-end"><Button onClick={() => mkInvite.mutate()} disabled={mkInvite.isPending} className="w-full">➕ Create link</Button></div>
        </div>
        <div className="mt-4 space-y-2">
          {(invites.data ?? []).map((i) => (
            <div key={i.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-2 text-sm">
              <code className="break-all">{i.url ?? i.code}</code>
              <Badge>{i.uses}/{i.maxUses} used</Badge>
              {i.expiresAt ? <span className="text-slate-500">until {new Date(i.expiresAt).toLocaleDateString()}</span> : null}
              {i.label ? <span className="text-slate-500">{i.label}</span> : null}
              <div className="ml-auto flex gap-2">
                {i.url ? <Button variant="secondary" onClick={() => { void navigator.clipboard?.writeText(i.url!); toast("Copied"); }}>Copy</Button> : null}
                <Button variant="danger" onClick={() => rmInvite.mutate(i.id)}>Disable</Button>
              </div>
            </div>
          ))}
          {invites.data && invites.data.length === 0 ? <p className="text-sm text-slate-500">No active invite links.</p> : null}
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex gap-2">
          {(["PENDING", "APPROVED", "REJECTED"] as const).map((t) => (
            <Button key={t} variant={tab === t ? "primary" : "secondary"} onClick={() => setTab(t)}>
              {t === "PENDING" ? "⏳ Waiting" : t === "APPROVED" ? "✅ Approved" : "❌ Rejected"}
            </Button>
          ))}
        </div>
        {apps.isLoading ? <p className="text-sm text-slate-500">Loading…</p> : null}
        {apps.data && apps.data.length === 0 ? <p className="text-sm text-slate-500">Nothing here.</p> : null}
        <div className="space-y-3">
          {(apps.data ?? []).map((a) => (
            <div key={a.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-0 flex-1 space-y-1 text-sm">
                  <div className="text-base font-semibold">{a.name}{a.business ? <span className="font-normal text-slate-500"> — {a.business}</span> : null}</div>
                  <div className="text-slate-500">{who(a) || "—"} · applied {new Date(a.createdAt).toLocaleString()}</div>
                  <div>🛒 <b>Sells on:</b> {a.channels}</div>
                  {a.links ? <div className="break-all">🌐 {a.links}</div> : null}
                  <div className="text-slate-600">{[a.volume ? `📈 ${a.volume}` : null, a.country ? `🌍 ${a.country}` : null, a.contact ? `📞 ${a.contact}` : null, a.inviteCode ? `🎟 invite ${a.inviteCode}` : null].filter(Boolean).join(" · ")}</div>
                  {a.note ? <div className="text-red-600">📝 {a.note}</div> : null}
                  {a.reviewedAt ? <div className="text-xs text-slate-400">Reviewed {new Date(a.reviewedAt).toLocaleString()} by {a.reviewedBy}</div> : null}
                </div>
                <div className="flex gap-2">
                  {a.status === "PENDING" ? (
                    <>
                      <Button onClick={() => act.mutate({ id: a.id, what: "approve" })} disabled={act.isPending}>✅ Approve</Button>
                      <Button variant="danger" disabled={act.isPending} onClick={() => { const note = window.prompt("Reason the applicant will see (optional):") ?? undefined; act.mutate({ id: a.id, what: "reject", ...(note ? { note } : {}) }); }}>❌ Reject</Button>
                    </>
                  ) : a.status === "APPROVED" ? (
                    <Button variant="secondary" onClick={() => act.mutate({ id: a.id, what: "withdraw" })}>🚫 Withdraw access</Button>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
