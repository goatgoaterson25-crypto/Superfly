import { useEffect, useState } from "react";
import { Pizza, Radio, Send, Soup, Utensils, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isSupabaseLive } from "@/lib/superfli/backend";
import { coinCost, feeLabel, GIFT_DEFS } from "@/lib/superfli/gifts";
import { useSuperfli } from "@/lib/superfli/store";
import { cn } from "@/lib/utils";

const GIFT_ICON = {
  c10: Radio,
  c50: Zap,
  c200: Radio,
  c1000: Zap,
  taco: Utensils,
  pizza: Pizza,
  ramen: Soup,
} as const;

export function SidePanels() {
  const panel = useSuperfli((s) => s.panel);
  const giftOpen = useSuperfli((s) => s.giftOpen);
  const setPanel = useSuperfli((s) => s.setPanel);
  const setGiftOpen = useSuperfli((s) => s.setGiftOpen);

  return (
    <>
      {panel || giftOpen ? (
        <button
          type="button"
          aria-label="Close panel"
          className="absolute inset-0 z-30 bg-bg/50 transition-opacity duration-300"
          onClick={() => {
            setPanel(null);
            setGiftOpen(false);
          }}
        />
      ) : null}
      <ChatPanel />
      <DashPanel />
      <GiftSheet />
    </>
  );
}

function ChatPanel() {
  const open = useSuperfli((s) => s.panel === "chat");
  const comments = useSuperfli((s) => s.comments);
  const addComment = useSuperfli((s) => s.addComment);
  const userHash = useSuperfli((s) => s.userHash);
  const [draft, setDraft] = useState("");

  return (
    <aside
      className={cn(
        "panel-left absolute inset-y-0 left-0 z-40 flex w-[min(22rem,88vw)] flex-col border-r border-border bg-surface",
        open && "open",
      )}
      aria-hidden={!open}
      {...(!open ? { inert: true } : {})}
    >
      <div className="border-b border-border px-4 py-3">
        <p className="text-[0.62rem] tracking-widest text-tor">PUBLIC CHANNEL</p>
        <h2 className="text-sm font-semibold text-fg">Live chat</h2>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {comments.length === 0 ? (
          <p className="text-sm leading-relaxed text-muted">
            No packets yet. Drop a line — it stays on this node unless you wire Supabase.
          </p>
        ) : (
          comments.map((c) => (
            <article key={c.id} className="rounded-md border border-border bg-elevated px-3 py-2">
              <p className="text-[0.58rem] tracking-wide text-subtle">
                {c.userHash === userHash ? "YOU" : c.userHash} · {new Date(c.ts).toLocaleTimeString()}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-pretty text-fg">{c.body}</p>
            </article>
          ))
        )}
      </div>
      {open ? (
        <form
          className="flex gap-2 border-t border-border p-3"
          onSubmit={(e) => {
            e.preventDefault();
            addComment(draft);
            setDraft("");
          }}
        >
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Say something"
            maxLength={280}
          />
          <Button type="submit" size="icon" aria-label="Send">
            <Send className="size-4" />
          </Button>
        </form>
      ) : null}
    </aside>
  );
}

function DashPanel() {
  const open = useSuperfli((s) => s.panel === "dash");
  const vault = useSuperfli((s) => s.vault);
  const gifts = useSuperfli((s) => s.gifts);
  const keys = useSuperfli((s) => s.keys);
  const userHash = useSuperfli((s) => s.userHash);
  const coins = useSuperfli((s) => s.coins);
  const pool = useSuperfli((s) => s.pool.length);
  const apiNote = useSuperfli((s) => s.apiNote);
  const saveKeys = useSuperfli((s) => s.saveKeys);
  const replayVault = useSuperfli((s) => s.replayVault);
  const live = isSupabaseLive(keys);
  const [pexels, setPexels] = useState(keys.pexels);
  const [pixabay, setPixabay] = useState(keys.pixabay);
  const [supabaseUrl, setSupabaseUrl] = useState(keys.supabaseUrl);
  const [supabaseKey, setSupabaseKey] = useState(keys.supabaseKey);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setPexels(keys.pexels);
    setPixabay(keys.pixabay);
    setSupabaseUrl(keys.supabaseUrl);
    setSupabaseKey(keys.supabaseKey);
  }, [keys]);

  return (
    <aside
      className={cn(
        "panel-right absolute inset-y-0 right-0 z-40 flex w-[min(24rem,90vw)] flex-col overflow-y-auto border-l border-border bg-surface",
        open && "open",
      )}
      aria-hidden={!open}
      {...(!open ? { inert: true } : {})}
    >
      <div className="border-b border-border px-4 py-3">
        <p className="text-[0.62rem] tracking-widest text-live">PRIVATE NODE</p>
        <h2 className="text-sm font-semibold text-fg">Dashboard</h2>
      </div>

      <section className="space-y-2 border-b border-border px-4 py-4">
        <div className="flex flex-wrap gap-1">
          <Badge tone={live ? "live" : "sand"}>{live ? "SUPABASE LIVE" : "LOCAL MODE"}</Badge>
          <Badge tone="dim">{userHash}</Badge>
        </div>
        <p className="text-sm leading-relaxed text-muted">{apiNote}</p>
        <p className="text-[0.7rem] tabular-nums text-subtle">
          {coins}c · vault {vault.length} · pool {pool} · gifts {gifts.length}
        </p>
      </section>

      <section className="space-y-2 border-b border-border px-4 py-4">
        <h3 className="text-[0.7rem] tracking-widest text-live">VAULT</h3>
        {vault.length === 0 ? (
          <p className="text-sm leading-relaxed text-muted">
            Saved videos live here. Everything else is destroyed on the next swipe.
          </p>
        ) : (
          <ul className="space-y-2">
            {vault.map((v) => (
              <li key={v.id}>
                <button
                  type="button"
                  onClick={() => replayVault(v)}
                  className="w-full rounded-md border border-border bg-elevated px-3 py-2 text-left"
                >
                  <p className="truncate text-xs font-medium text-fg">{v.title}</p>
                  <p className="mt-0.5 text-[0.6rem] text-subtle">
                    {v.source} · {v.query}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3 px-4 py-4">
        <h3 className="text-[0.7rem] tracking-widest text-live">APIS</h3>
        <p className="text-sm leading-relaxed text-muted">
          Keys stay on this device. Never paste them into a repo.
        </p>
        {open ? (
          <>
            <label className="block space-y-1 text-[0.65rem] tracking-wide text-subtle">
              PEXELS KEY
              <Input value={pexels} onChange={(e) => setPexels(e.target.value)} autoComplete="off" />
            </label>
            <label className="block space-y-1 text-[0.65rem] tracking-wide text-subtle">
              PIXABAY KEY
              <Input value={pixabay} onChange={(e) => setPixabay(e.target.value)} autoComplete="off" />
            </label>
            <label className="block space-y-1 text-[0.65rem] tracking-wide text-subtle">
              SUPABASE URL
              <Input
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                placeholder="https://xxxx.supabase.co"
                autoComplete="off"
              />
            </label>
            <label className="block space-y-1 text-[0.65rem] tracking-wide text-subtle">
              SUPABASE ANON KEY
              <Input
                value={supabaseKey}
                onChange={(e) => setSupabaseKey(e.target.value)}
                autoComplete="off"
              />
            </label>
            <Button
              type="button"
              onClick={async () => {
                await saveKeys({ pexels, pixabay, supabaseUrl, supabaseKey });
                setSaved(true);
                window.setTimeout(() => setSaved(false), 1600);
              }}
            >
              {saved ? "Saved" : "Save keys"}
            </Button>
          </>
        ) : null}
      </section>
    </aside>
  );
}

function GiftSheet() {
  const open = useSuperfli((s) => s.giftOpen);
  const coins = useSuperfli((s) => s.coins);
  const sendGift = useSuperfli((s) => s.sendGift);
  const gifts = useSuperfli((s) => s.gifts);
  const [err, setErr] = useState<string | null>(null);

  return (
    <div
      className={cn(
        "sheet-up absolute inset-x-0 bottom-0 z-40 max-h-[78%] overflow-y-auto rounded-t-xl border border-border bg-surface px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]",
        open && "open",
      )}
      aria-hidden={!open}
      {...(!open ? { inert: true } : {})}
    >
      <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border" />
      <div className="mb-3 flex items-end justify-between">
        <div>
          <p className="text-[0.62rem] tracking-widest text-live">SAINT LEDGER</p>
          <h2 className="text-sm font-semibold">Send a gift</h2>
        </div>
        <p className="text-sm tabular-nums text-live">{coins}c</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {GIFT_DEFS.map((def) => {
          const Icon = GIFT_ICON[def.id as keyof typeof GIFT_ICON] ?? Radio;
          return (
            <button
              key={def.id}
              type="button"
              onClick={() => {
                const msg = sendGift(def.id);
                setErr(msg);
              }}
              className="rounded-lg border border-border bg-elevated px-3 py-3 text-left transition-colors duration-150 hover:border-live/40"
            >
              <Icon className="size-4 text-live" />
              <p className="mt-2 text-xs font-semibold tracking-wide">{def.label}</p>
              <p className="mt-1 text-[0.62rem] text-muted">
                {coinCost(def)}c · ${def.usd} · {feeLabel(def.fee)}
              </p>
              {def.vendor ? (
                <p className="mt-1 text-[0.58rem] text-subtle">{def.vendor}</p>
              ) : null}
            </button>
          );
        })}
      </div>
      {err ? <p className="mt-3 text-sm text-danger">{err}</p> : null}
      {gifts[0] ? (
        <p className="mt-3 text-[0.7rem] text-muted">
          Last: {gifts[0].label} pending · {Math.round(gifts[0].fee * 100)}% saint
        </p>
      ) : null}
    </div>
  );
}
