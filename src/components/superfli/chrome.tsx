import { Gift, Heart, LayoutDashboard, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { isSupabaseLive } from "@/lib/superfli/backend";
import { useSuperfli } from "@/lib/superfli/store";
import { cn } from "@/lib/utils";

export function FeedChrome() {
  const current = useSuperfli((s) => s.queue[0] ?? null);
  const seen = useSuperfli((s) => s.seen);
  const pool = useSuperfli((s) => s.pool.length);
  const coins = useSuperfli((s) => s.coins);
  const onion = useSuperfli((s) => s.onion);
  const liked = useSuperfli((s) => (s.queue[0] ? s.likedSrcs.includes(s.queue[0].src) : false));
  const videoStatus = useSuperfli((s) => s.videoStatus);
  const keys = useSuperfli((s) => s.keys);
  const gifts = useSuperfli((s) => s.gifts);
  const toggleLike = useSuperfli((s) => s.toggleLike);
  const setPanel = useSuperfli((s) => s.setPanel);
  const setGiftOpen = useSuperfli((s) => s.setGiftOpen);
  const live = isSupabaseLive(keys);
  const pending = gifts.filter((g) => g.status === "pending").slice(0, 3);

  return (
    <>
      <div className="progress-track" aria-hidden>
        <div className="progress-bar" />
      </div>

      <header className="ui-layer layer-header pointer-events-auto absolute inset-x-0 top-0 z-20 px-3 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between gap-3 border-b border-live/25 bg-bg/90 px-1 py-2 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2">
            <span className="live-dot" aria-hidden />
            <div className="min-w-0">
              <p className="truncate text-[0.72rem] font-semibold tracking-wide text-live">
                SUPERFLY // LIVE // MP4://∞
              </p>
              <p className="truncate text-[0.52rem] tracking-wide text-tor">
                {onion} • POOL {pool} • TOR EXIT {(seen % 5) + 1}
              </p>
            </div>
          </div>
          <div className="ui-layer layer-coins rounded-sm border border-live/30 bg-bg/80 px-2 py-1 text-[0.62rem] tabular-nums tracking-wide text-live">
            {coins}c
          </div>
        </div>
      </header>

      {!current ? null : (
        <>
          <div className="ui-layer layer-banner pointer-events-none absolute top-[4.7rem] left-1/2 z-10 w-max max-w-[78%] -translate-x-1/2 rounded-sm border border-live/40 bg-bg/85 px-2.5 py-1 text-center text-[0.58rem] tracking-wide text-live backdrop-blur-md">
            PULLING NEXT // SOUND ON // {current.idx} / ∞ • {pool} LIVE
          </div>

          <div className="ui-layer layer-actions pointer-events-auto absolute right-2 bottom-[9.5rem] z-20 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={toggleLike}
              className={cn(
                "flex size-14 flex-col items-center justify-center rounded-sm border bg-live/10 text-live backdrop-blur-md transition-[color,background-color,border-color,transform] duration-150",
                liked
                  ? "border-danger bg-danger/15 text-danger heart-pop"
                  : "border-live/40",
              )}
              aria-label={liked ? "Remove from vault" : "Save to vault"}
            >
              <Heart className={cn("size-5", liked && "fill-danger")} />
              <span className="mt-0.5 text-[0.55rem] font-semibold tracking-wide">
                {liked ? "SAVED" : "SAVE"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPanel("chat")}
              className="flex size-14 flex-col items-center justify-center rounded-sm border border-live/40 bg-live/10 text-live backdrop-blur-md"
              aria-label="Open chat"
            >
              <MessageCircle className="size-5" />
              <span className="mt-0.5 text-[0.55rem] font-semibold tracking-wide">CHAT</span>
            </button>
            <button
              type="button"
              onClick={() => setGiftOpen(true)}
              className="flex size-14 flex-col items-center justify-center rounded-sm border border-live/40 bg-live/10 text-live backdrop-blur-md"
              aria-label="Send gift"
            >
              <Gift className="size-5" />
              <span className="mt-0.5 text-[0.55rem] font-semibold tracking-wide">GIFT</span>
            </button>
            <button
              type="button"
              onClick={() => setPanel("dash")}
              className="flex size-14 flex-col items-center justify-center rounded-sm border border-live/40 bg-live/10 text-live backdrop-blur-md"
              aria-label="Open dashboard"
            >
              <LayoutDashboard className="size-5" />
              <span className="mt-0.5 text-[0.55rem] font-semibold tracking-wide">DASH</span>
            </button>
          </div>

          <div className="ui-layer layer-overlay pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-bg via-bg/80 to-transparent px-4 pt-16 pb-[max(1.4rem,env(safe-area-inset-bottom))]">
            <div className="flex flex-wrap gap-1">
              <Badge>{current.badges[0]}</Badge>
              <Badge tone="tor">{current.badges[1]}</Badge>
              <Badge tone="dim">NODE {current.node}</Badge>
              <Badge tone={live ? "live" : "sand"}>{live ? "SUPABASE" : "LOCAL"}</Badge>
              <Badge tone={videoStatus === "playing" ? "live" : "dim"}>
                {videoStatus === "playing" ? "PLAYING" : videoStatus === "error" ? "SKIP" : "SYNC"}
              </Badge>
              <Badge tone="danger">9%/25% SAINT</Badge>
            </div>
            <h1 className="mt-2 text-balance text-[0.9rem] font-semibold tracking-wide text-live uppercase">
              {current.title}
            </h1>
            <p className="mt-1 text-sm leading-snug text-muted">
              {videoStatus === "playing" ? "backend LIVE" : "backend SYNC"} // {current.node} NODE // PEERS{" "}
              {current.peers} // TOR // {current.source} // {current.query}
            </p>
            {pending.length > 0 ? (
              <p className="mt-2 text-[0.62rem] tracking-wide text-sand">
                GIFTS {pending.map((g) => g.label).join(" · ")}
              </p>
            ) : null}
          </div>
        </>
      )}
    </>
  );
}
