"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Input, Label } from "@/components/ui";
import { apiData } from "@/lib/api";
import { authStore } from "@/lib/auth-store";
import { errorMessage } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [ticket, setTicket] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState("");
  const [via, setVia] = useState<"email" | "telegram">("telegram");
  const [code, setCode] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = ticket
        ? await apiData<{ accessToken: string }>("/auth/login/code", { method: "POST", body: { ticket, code: code.trim() } })
        : await apiData<{ accessToken?: string; needCode?: boolean; ticket?: string; sentTo?: string; via?: string }>("/auth/login", { method: "POST", body: { email, password } });
      if ("needCode" in res && res.needCode && res.ticket) {
        setTicket(res.ticket);
        setSentTo(res.sentTo ?? "Telegram");
        setVia(res.via === "email" ? "email" : "telegram");
        setPassword("");
        return;
      }
      if (!res.accessToken) throw new Error("Sign-in failed.");
      authStore.setToken(res.accessToken);
      router.push("/");
    } catch (err) {
      const msg = errorMessage(err);
      setError(msg);
      if (ticket && /expired|sign in again/i.test(msg)) { setTicket(null); setCode(""); }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <Card className="w-full max-w-sm">
        <h1 className="mb-1 text-lg font-semibold">Get It Sasta</h1>
        <p className="mb-6 text-sm text-slate-500">Admin console</p>
        <form onSubmit={submit} className="space-y-4">
          {ticket ? (
            <div>
              <Label>🔐 Code sent to {sentTo}</Label>
              <Input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} required autoFocus placeholder="6-digit code" />
              <p className="mt-1 text-xs text-slate-500">
                {via === "email"
                  ? "Check that inbox — and the Spam folder — for the 6-digit code. Valid 5 minutes."
                  : "Open the bot in Telegram — the code is there. Valid 5 minutes."}
              </p>
            </div>
          ) : (<>
          <div>
            <Label>Email</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </div>
          <div>
            <Label>Password</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          </>)}
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <Button type="submit" disabled={busy} className="w-full">{busy ? "Signing in…" : ticket ? "Verify" : "Sign in"}</Button>
          {ticket ? <button type="button" className="w-full text-xs text-slate-500 underline" onClick={() => { setTicket(null); setCode(""); setError(null); }}>← Start over</button> : null}
        </form>
      </Card>
    </div>
  );
}
