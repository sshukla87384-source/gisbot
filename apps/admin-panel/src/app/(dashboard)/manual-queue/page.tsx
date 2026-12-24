"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Badge, Button, Card } from "@/components/ui";
import { useToast } from "@/components/toast";
import { apiData } from "@/lib/api";
import { errorMessage, timeAgo } from "@/lib/utils";

interface QueueItem {
  id: string;
  productNameSnap: string;
  variantNameSnap: string;
  /** 📧 What the customer sent for products that ask for it (e.g. their email). */
  customerInput?: string | null;
  variant?: { product?: { customerInputLabel?: string | null } };
}
interface QueueOrder {
  id: string;
  orderNumber: string;
  paidAt: string | null;
  user?: { telegramHandle?: string | null; firstName?: string | null };
  items: QueueItem[];
}

export default function ManualQueue() {
  const router = useRouter();
  const qc = useQueryClient();
  const toast = useToast();
  const { data, isLoading } = useQuery({ queryKey: ["manual-queue"], queryFn: () => apiData<QueueOrder[]>("/orders/queue/manual") });
  const done = useMutation({
    mutationFn: (itemId: string) => apiData(`/orders/items/${itemId}/input-done`, { method: "POST", body: {} }),
    onSuccess: () => { toast("Done — the customer was told"); void qc.invalidateQueries({ queryKey: ["manual-queue"] }); },
    onError: (e) => toast(errorMessage(e), "error"),
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Manual fulfillment queue</h1>
      {isLoading ? <p className="text-slate-400">Loading…</p> : (data ?? []).length === 0 ? (
        <Card><p className="text-sm text-slate-400">Nothing waiting. 🎉</p></Card>
      ) : (
        <div className="space-y-3">
          {data!.map((o) => {
            const age = timeAgo(o.paidAt);
            const tone = age.hours > 9 ? "red" : age.hours > 6 ? "yellow" : "green";
            return (
              <Card key={o.id}>
                <div className="flex items-center justify-between">
                  <button className="font-mono text-sm font-semibold hover:underline" onClick={() => router.push(`/orders/${o.id}`)}>{o.orderNumber}</button>
                  <Badge tone={tone}>waiting {age.label}</Badge>
                </div>
                <p className="mt-1 text-sm text-slate-500">{o.user?.telegramHandle ? `@${o.user.telegramHandle}` : o.user?.firstName ?? "—"}</p>
                <div className="mt-2 space-y-2">
                  {o.items.map((i) => {
                    const label = i.variant?.product?.customerInputLabel;
                    return (
                      <div key={i.id} className="flex flex-wrap items-center gap-2 text-sm">
                        <span>{i.productNameSnap} <span className="text-slate-400">({i.variantNameSnap})</span></span>
                        {label ? (
                          i.customerInput ? (
                            <>
                              <span className="text-slate-500">· {label}:</span>
                              <code className="rounded bg-slate-100 px-1">{i.customerInput}</code>
                              <Button className="ml-auto" disabled={done.isPending} onClick={() => done.mutate(i.id)}>✅ Mark done</Button>
                            </>
                          ) : (
                            <Badge tone="yellow">⏳ waiting for the customer&apos;s {label}</Badge>
                          )
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
