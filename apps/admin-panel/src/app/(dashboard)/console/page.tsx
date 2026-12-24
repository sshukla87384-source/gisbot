"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { useToast } from "@/components/toast";
import { apiData } from "@/lib/api";
import { errorMessage } from "@/lib/utils";

/**
 * 🖥 Bot admin (full control): every screen, button and wizard of the bot's
 * admin panel, in the browser. Taps and typed answers run the bot's own admin
 * code on the server; the screens it would send to your Telegram show here.
 */
interface CButton { text: string; data?: string; url?: string; copy?: string }
interface CMessage { id: number; html: string; buttons: CButton[][]; kind: string; edit?: boolean; markupOnly?: boolean }
interface CResult { ok: boolean; messages: CMessage[]; deleted: number[]; alert: string | null; awaiting: string | null; error?: string }

const ALLOWED = new Set(["B", "STRONG", "I", "EM", "U", "INS", "S", "STRIKE", "DEL", "CODE", "PRE", "A", "BLOCKQUOTE", "BR", "SPAN"]);

/** Telegram-style HTML → safe DOM HTML (only formatting tags; links http(s) only). */
function safeHtml(src: string): string {
  if (typeof window === "undefined") return "";
  const doc = new DOMParser().parseFromString(`<div>${src.replace(/<tg-emoji[^>]*>([\s\S]*?)<\/tg-emoji>/gi, "$1")}</div>`, "text/html");
  const walk = (node: Element): void => {
    for (const child of Array.from(node.children)) {
      walk(child);
      if (!ALLOWED.has(child.tagName)) { child.replaceWith(...Array.from(child.childNodes)); continue; }
      for (const a of Array.from(child.attributes)) {
        const keep = child.tagName === "A" && a.name === "href" && /^https?:\/\//i.test(a.value);
        if (!keep) child.removeAttribute(a.name);
      }
      if (child.tagName === "A") { child.setAttribute("target", "_blank"); child.setAttribute("rel", "noopener noreferrer"); }
    }
  };
  const root = doc.body.firstElementChild as Element;
  walk(root);
  return root.innerHTML;
}

export default function ConsolePage() {
  const toast = useToast();
  const [msgs, setMsgs] = useState<CMessage[]>([]);
  const [awaiting, setAwaiting] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const apply = useCallback((r: CResult) => {
    setMsgs((cur) => {
      let list = cur.filter((m) => !r.deleted.includes(m.id));
      for (const m of r.messages) {
        const i = list.findIndex((x) => x.id === m.id);
        if (i >= 0) {
          const merged = m.markupOnly ? { ...list[i]!, buttons: m.buttons } : m;
          list = [...list.slice(0, i), merged, ...list.slice(i + 1)];
        } else list = [...list, m];
      }
      return list.slice(-40);
    });
    setAwaiting(r.awaiting);
    if (r.alert) toast(r.alert);
    if (!r.ok && r.error) toast(r.error, "error");
  }, [toast]);

  const send = useCallback(async (payload: { kind: "open" | "callback" | "text"; data?: string; text?: string; messageId?: number }) => {
    setBusy(true);
    try {
      const r = await apiData<CResult>("/admin-console", { method: "POST", body: payload });
      apply(r);
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusy(false);
    }
  }, [apply, toast]);

  useEffect(() => { void send({ kind: "open" }); }, [send]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const tap = (m: CMessage, b: CButton) => {
    if (b.url) { window.open(b.url, "_blank", "noopener"); return; }
    if (b.copy) { void navigator.clipboard.writeText(b.copy).then(() => toast("Copied")); return; }
    if (b.data) void send({ kind: "callback", data: b.data, messageId: m.id });
  };
  const submit = () => {
    const t = text.trim();
    if (!t || busy) return;
    setText("");
    setMsgs((cur) => [...cur, { id: -Date.now(), html: awaiting && /pass|key|secret|mail_|google/i.test(awaiting) ? "•••••• (hidden)" : t.replace(/&/g, "&amp;").replace(/</g, "&lt;"), buttons: [], kind: "me" }]);
    void send({ kind: "text", text: t });
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h1 className="text-xl font-semibold">🤖 Bot admin — full control</h1>
        <span className="text-xs text-slate-400">Everything the bot's admin panel can do, from here. Changes are live.</span>
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" onClick={() => void send({ kind: "callback", data: "adm:home" })} disabled={busy}>🏠 Panel</Button>
          <Button variant="secondary" onClick={() => setMsgs([])} disabled={busy}>🧹 Clear</Button>
        </div>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
        {msgs.map((m) => (
          <div key={m.id} className={m.kind === "me" ? "ml-auto max-w-[80%] rounded-2xl bg-indigo-600 px-4 py-2 text-sm text-white" : "max-w-[720px] rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"}>
            {m.kind === "photo" || m.kind === "document" ? <div className="mb-1 text-xs text-slate-400">{m.kind === "photo" ? "🖼 (image — open the bot to view)" : "📄 (file — open the bot to download)"}</div> : null}
            <div className="whitespace-pre-wrap break-words text-sm leading-relaxed [&_a]:text-indigo-600 [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:pl-3 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1"
              dangerouslySetInnerHTML={{ __html: m.kind === "me" ? m.html : safeHtml(m.html) }} />
            {m.buttons.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {m.buttons.map((row, ri) => (
                  <div key={ri} className="flex gap-1.5">
                    {row.map((b, bi) => (
                      <button key={bi} type="button" disabled={busy} onClick={() => tap(m, b)}
                        className="flex-1 truncate rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 disabled:opacity-50">
                        {b.text}{b.url ? " ↗" : ""}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {busy && <div className="text-xs text-slate-400">⏳ Working…</div>}
        <div ref={endRef} />
      </div>
      <div className="mt-3 flex gap-2">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
          placeholder={awaiting ? "The bot is waiting for your answer — type it here and press Enter" : "Tap a button above. When a step asks you to type something, type it here."}
          className="flex-1 rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-400" />
        <Button onClick={submit} disabled={busy || !text.trim()}>Send</Button>
      </div>
      <p className="mt-1 text-xs text-slate-400">Photos and files (product images, stock files) are still sent in Telegram; everything else works here.</p>
    </div>
  );
}
