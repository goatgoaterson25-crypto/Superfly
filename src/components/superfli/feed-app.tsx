import { useEffect } from "react";
import { FeedChrome } from "./chrome";
import { SidePanels } from "./panels";
import { VideoStage } from "./video-stage";
import { useSuperfli } from "@/lib/superfli/store";
import { cn } from "@/lib/utils";

export function FeedApp() {
  const hydrate = useSuperfli((s) => s.hydrate);
  const uiHidden = useSuperfli((s) => s.uiHidden);
  const flash = useSuperfli((s) => s.flash);

  useEffect(() => {
    void useSuperfli.persist.rehydrate();
    useSuperfli.getState().hydrate();
    const t = window.setTimeout(() => {
      if (!useSuperfli.getState().ready) useSuperfli.getState().hydrate();
    }, 80);
    return () => window.clearTimeout(t);
  }, [hydrate]);

  return (
    <main className={cn("relative h-dvh overflow-hidden bg-bg text-fg", uiHidden && "ui-hidden")}>
      <VideoStage />
      <FeedChrome />
      <SidePanels />
      <div className="scanlines" aria-hidden />
      {flash ? (
        <div className="destroyed-flash pointer-events-none absolute inset-0 z-50 flex items-center justify-center bg-bg/80">
          <div className="text-center">
            <p className="text-[0.62rem] tracking-[0.25em] text-danger">NO LOOKING BACK</p>
            <p className="mt-2 text-lg font-semibold tracking-wide text-fg">
              {flash === "vaulted" ? "VAULTED" : "VIDEO DESTROYED"}
            </p>
            <p className="mt-1 text-xs tracking-widest text-muted">
              {flash === "vaulted" ? "SAVED FOREVER" : "GONE FOREVER"}
            </p>
          </div>
        </div>
      ) : null}
    </main>
  );
}
