import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useSuperfli } from "@/lib/superfli/store";

const SWIPE = 60;
const WHEEL = 36;

function forceSound(el: HTMLVideoElement) {
  el.muted = false;
  el.defaultMuted = false;
  el.volume = 1;
}

export function VideoStage() {
  const current = useSuperfli((s) => s.queue[0] ?? null);
  const nextItem = useSuperfli((s) => s.queue[1] ?? null);
  const upcoming = useSuperfli((s) => s.queue[2] ?? null);
  const videoStatus = useSuperfli((s) => s.videoStatus);
  const next = useSuperfli((s) => s.next);
  const prevBlocked = useSuperfli((s) => s.prevBlocked);
  const showUi = useSuperfli((s) => s.showUi);
  const hideUi = useSuperfli((s) => s.hideUi);
  const uiHidden = useSuperfli((s) => s.uiHidden);
  const setPanel = useSuperfli((s) => s.setPanel);
  const toggleLike = useSuperfli((s) => s.toggleLike);
  const markPlaying = useSuperfli((s) => s.markPlaying);
  const markError = useSuperfli((s) => s.markError);
  const panel = useSuperfli((s) => s.panel);
  const giftOpen = useSuperfli((s) => s.giftOpen);

  const videoRef = useRef<HTMLVideoElement>(null);
  const start = useRef({ x: 0, y: 0, t: 0 });
  const lastTap = useRef(0);
  const locked = useRef(false);
  const armed = useRef(false);
  const [needsSound, setNeedsSound] = useState(false);

  const playLoud = (el: HTMLVideoElement | null) => {
    if (!el) return;
    forceSound(el);
    const pending = el.play();
    if (!pending) return;
    pending
      .then(() => {
        forceSound(el);
        armed.current = true;
        setNeedsSound(false);
      })
      .catch(() => {
        if (!armed.current) setNeedsSound(true);
      });
  };

  useEffect(() => {
    const unlock = () => {
      armed.current = true;
      setNeedsSound(false);
      playLoud(videoRef.current);
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !current) return;
    if (typeof current.start === "number") {
      const seek = () => {
        el.currentTime = current.start ?? 0;
      };
      if (el.readyState >= 1) seek();
      else el.addEventListener("loadedmetadata", seek, { once: true });
    }
    playLoud(el);
  }, [current?.id]);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (panel || giftOpen) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > WHEEL) {
        e.preventDefault();
        if (locked.current) return;
        locked.current = true;
        setPanel(e.deltaX > 0 ? "dash" : "chat");
        window.setTimeout(() => {
          locked.current = false;
        }, 420);
        return;
      }
      if (Math.abs(e.deltaY) < WHEEL) return;
      e.preventDefault();
      if (locked.current) return;
      locked.current = true;
      if (e.deltaY > 0) next();
      else prevBlocked();
      window.setTimeout(() => {
        locked.current = false;
      }, 480);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [giftOpen, next, panel, prevBlocked, setPanel]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        prevBlocked();
      } else if (e.key === "ArrowLeft") setPanel("chat");
      else if (e.key === "ArrowRight") setPanel("dash");
      else if (e.key === "Escape") setPanel(null);
      else if (e.key === "l" || e.key === "L") toggleLike();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prevBlocked, setPanel, toggleLike]);

  const onPointerDown = (e: PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY, t: Date.now() };
  };

  const onPointerUp = (e: PointerEvent) => {
    if (panel || giftOpen) {
      setPanel(null);
      return;
    }
    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;
    const dt = Date.now() - start.current.t;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > SWIPE) {
      setPanel(dx < 0 ? "chat" : "dash");
      return;
    }
    if (Math.abs(dy) > SWIPE && dt < 700) {
      if (dy < 0) next();
      else prevBlocked();
      return;
    }
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && dt < 350) {
      const now = Date.now();
      if (now - lastTap.current < 280) {
        toggleLike();
        lastTap.current = 0;
        return;
      }
      lastTap.current = now;
      if (uiHidden) showUi();
      else hideUi();
    }
  };

  return (
    <div
      className="absolute inset-0 bg-bg"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      {current ? (
        <video
          key={current.id}
          ref={videoRef}
          className="h-full w-full object-cover contrast-[1.08] brightness-[0.92]"
          src={current.src}
          loop={current.end == null}
          playsInline
          autoPlay
          preload="auto"
          onLoadedData={() => {
            const el = videoRef.current;
            if (!el) return;
            forceSound(el);
            if (typeof current.start === "number") el.currentTime = current.start;
            markPlaying();
            playLoud(el);
          }}
          onPlaying={() => {
            const el = videoRef.current;
            if (el) forceSound(el);
            markPlaying();
          }}
          onVolumeChange={() => {
            const el = videoRef.current;
            if (el) forceSound(el);
          }}
          onTimeUpdate={() => {
            const el = videoRef.current;
            if (!el || current.end == null || current.start == null) return;
            if (el.currentTime >= current.end - 0.05) el.currentTime = current.start;
          }}
          onError={markError}
        />
      ) : null}
      {nextItem ? (
        <video key={`pre-${nextItem.id}`} className="hidden" src={nextItem.src} preload="auto" muted playsInline />
      ) : null}
      {upcoming ? (
        <video key={`pre2-${upcoming.id}`} className="hidden" src={upcoming.src} preload="auto" muted playsInline />
      ) : null}
      {videoStatus !== "playing" && !needsSound ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-bg/40">
          <p className="text-center text-[0.7rem] tracking-widest text-live">
            {videoStatus === "error"
              ? "CORRUPT HEADER // SKIPPING"
              : "PULLING NEXT RANDOM FROM POOL"}
          </p>
        </div>
      ) : null}
      {needsSound ? (
        <button
          type="button"
          className="absolute inset-0 z-10 flex items-center justify-center bg-bg/55"
          onClick={() => playLoud(videoRef.current)}
        >
          <span className="border border-live bg-bg/90 px-4 py-3 text-[0.72rem] tracking-[0.2em] text-live">
            TAP // SOUND ON
          </span>
        </button>
      ) : null}
    </div>
  );
}
