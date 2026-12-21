import { create } from "zustand";
import { persist } from "zustand/middleware";
import { coinCost, GIFT_DEFS } from "./gifts";
import {
  audioDeck,
  buildInitialPool,
  mintUserHash,
  mintVideo,
  randomOnion,
  shuffle,
} from "./pool";
import type {
  ApiKeys,
  ChatMessage,
  FlashKind,
  GiftRecord,
  Panel,
  PoolEntry,
  VideoItem,
} from "./types";
import {
  deleteVideo,
  insertComment,
  insertGift,
  insertLike,
  isSupabaseLive,
  loadFreeVideoApis,
  upsertVideo,
} from "./backend";

const IDLE_MS = 2500;

type SuperfliState = {
  ready: boolean;
  userHash: string;
  onion: string;
  coins: number;
  keys: ApiKeys;
  pool: PoolEntry[];
  deck: PoolEntry[];
  queue: VideoItem[];
  seen: number;
  vault: VideoItem[];
  likedSrcs: string[];
  comments: ChatMessage[];
  gifts: GiftRecord[];
  panel: Panel;
  giftOpen: boolean;
  uiHidden: boolean;
  flash: FlashKind;
  videoStatus: "loading" | "playing" | "error";
  apiNote: string;
  hydrate: () => void;
  showUi: () => void;
  hideUi: () => void;
  next: () => void;
  prevBlocked: () => void;
  toggleLike: () => void;
  setPanel: (panel: Panel) => void;
  setGiftOpen: (open: boolean) => void;
  addComment: (body: string) => void;
  sendGift: (defId: string) => string | null;
  saveKeys: (keys: ApiKeys) => Promise<void>;
  markPlaying: () => void;
  markError: () => void;
  replayVault: (item: VideoItem) => void;
  current: () => VideoItem | null;
  isLiked: (src?: string) => boolean;
};

let idleTimer: ReturnType<typeof setTimeout> | null = null;
let flashTimer: ReturnType<typeof setTimeout> | null = null;

function clearIdle() {
  if (idleTimer) {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
}

function armIdle(hide: () => void) {
  clearIdle();
  idleTimer = setTimeout(hide, IDLE_MS);
}

function blurActive() {
  if (typeof document === "undefined") return;
  const el = document.activeElement;
  if (el instanceof HTMLElement) el.blur();
}

function fillQueue(
  pool: PoolEntry[],
  deck: PoolEntry[],
  queue: VideoItem[],
  want: number,
): { queue: VideoItem[]; deck: PoolEntry[] } {
  const next = [...queue];
  let rest = [...deck];
  while (next.length < want) {
    if (!rest.length) rest = shuffle(pool.length ? [...pool, ...audioDeck()] : audioDeck());
    const entry = rest.pop();
    if (!entry) break;
    next.push(mintVideo(entry));
  }
  return { queue: next, deck: rest };
}

const emptyKeys: ApiKeys = {
  pexels: "",
  pixabay: "",
  supabaseUrl: "",
  supabaseKey: "",
};

export const useSuperfli = create<SuperfliState>()(
  persist(
    (set, get) => ({
      ready: false,
      userHash: "",
      onion: "boot...onion",
      coins: 250,
      keys: emptyKeys,
      pool: [],
      deck: [],
      queue: [],
      seen: 0,
      vault: [],
      likedSrcs: [],
      comments: [],
      gifts: [],
      panel: null,
      giftOpen: false,
      uiHidden: false,
      flash: null,
      videoStatus: "loading",
      apiNote: "SOUND ON // AUDIO POOL // ∞",

      current: () => get().queue[0] ?? null,
      isLiked: (src) => {
        const target = src ?? get().queue[0]?.src;
        if (!target) return false;
        return get().likedSrcs.includes(target);
      },

      hydrate: () => {
        const state = get();
        const userHash = state.userHash || mintUserHash();
        const pool = state.pool.length ? state.pool : buildInitialPool();
        const drawn = fillQueue(pool, state.deck, state.queue, 16);
        set({
          ready: true,
          userHash,
          pool,
          deck: drawn.deck,
          queue: drawn.queue,
          onion: randomOnion(),
          apiNote: `${pool.length} SOURCES // SOUND ON // ∞`,
        });
        void (async () => {
          const extra = await loadFreeVideoApis(get().keys);
          if (!extra.length) return;
          const merged = buildInitialPool(extra);
          set({
            pool: merged,
            apiNote: `${merged.length} SOURCES // PEXELS ${extra.filter((e) => e.source === "PEXELS").length} // PIXABAY ${extra.filter((e) => e.source === "PIXABAY").length}`,
          });
        })();
      },

      showUi: () => {
        set({ uiHidden: false });
        if (!get().panel && !get().giftOpen) armIdle(() => get().hideUi());
      },

      hideUi: () => {
        if (get().panel || get().giftOpen) return;
        set({ uiHidden: true });
      },

      next: () => {
        const { queue, likedSrcs, vault, pool, deck } = get();
        const current = queue[0];
        const rest = current ? queue.slice(1) : queue;
        const liked = current ? likedSrcs.includes(current.src) : false;
        const drawn = fillQueue(pool, deck, rest, 16);
        set({
          queue: drawn.queue,
          deck: drawn.deck,
          seen: get().seen + (current ? 1 : 0),
          vault:
            current && liked && !vault.some((v) => v.src === current.src)
              ? [current, ...vault]
              : vault,
          flash: current ? (liked ? "vaulted" : "destroyed") : null,
          videoStatus: "loading",
          uiHidden: false,
          onion: randomOnion(),
        });
        if (flashTimer) clearTimeout(flashTimer);
        flashTimer = setTimeout(() => set({ flash: null }), 1400);
        armIdle(() => get().hideUi());
      },

      prevBlocked: () => {
        const current = get().queue[0];
        const liked = current ? get().likedSrcs.includes(current.src) : false;
        set({ flash: liked ? "vaulted" : "destroyed", uiHidden: false });
        if (flashTimer) clearTimeout(flashTimer);
        flashTimer = setTimeout(() => set({ flash: null }), 1400);
        armIdle(() => get().hideUi());
      },

      toggleLike: () => {
        const item = get().queue[0];
        if (!item) return;
        const liked = get().likedSrcs.includes(item.src);
        if (liked) {
          set({
            likedSrcs: get().likedSrcs.filter((s) => s !== item.src),
            vault: get().vault.filter((v) => v.src !== item.src),
          });
        } else {
          set({
            likedSrcs: [...get().likedSrcs, item.src],
            vault: get().vault.some((v) => v.src === item.src)
              ? get().vault
              : [item, ...get().vault],
          });
          void insertLike(get().keys, item, get().userHash);
        }
        get().showUi();
      },

      setPanel: (panel) => {
        set({ panel, giftOpen: false, uiHidden: false });
        if (!panel) {
          blurActive();
          armIdle(() => get().hideUi());
        } else clearIdle();
      },

      setGiftOpen: (open) => {
        set({ giftOpen: open, uiHidden: false, panel: open ? null : get().panel });
        if (!open) {
          blurActive();
          armIdle(() => get().hideUi());
        } else clearIdle();
      },

      addComment: (body) => {
        const text = body.trim();
        if (!text) return;
        const msg: ChatMessage = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          body: text.slice(0, 280),
          userHash: get().userHash,
          ts: Date.now(),
        };
        set({ comments: [msg, ...get().comments].slice(0, 80) });
        void insertComment(get().keys, msg);
      },

      sendGift: (defId) => {
        const def = GIFT_DEFS.find((d) => d.id === defId);
        if (!def) return "Unknown gift";
        const cost = coinCost(def);
        if (get().coins < cost) return "Not enough coins";
        const gift: GiftRecord = {
          id: `g-${Date.now()}`,
          defId: def.id,
          label: def.label,
          kind: def.kind,
          coins: def.coins,
          costUsd: def.usd,
          fee: def.fee,
          vendor: def.vendor,
          senderHash: get().userHash,
          recipientHash: get().userHash,
          status: "pending",
          doorDashVerified: false,
          ts: Date.now(),
        };
        set({
          coins: get().coins - cost,
          gifts: [gift, ...get().gifts].slice(0, 40),
          giftOpen: false,
        });
        void insertGift(get().keys, gift);
        armIdle(() => get().hideUi());
        return null;
      },

      saveKeys: async (keys) => {
        set({ keys });
        const extra = await loadFreeVideoApis(keys);
        const merged = buildInitialPool(extra);
        const drawn = fillQueue(merged, [], [], 16);
        set({
          pool: merged,
          deck: drawn.deck,
          queue: drawn.queue,
          videoStatus: "loading",
          apiNote: `${merged.length} SOURCES // ${isSupabaseLive(keys) ? "SUPABASE LIVE" : "LOCAL MODE"}`,
        });
      },

      markPlaying: () => {
        const item = get().queue[0];
        set({ videoStatus: "playing" });
        if (item) void upsertVideo(get().keys, item);
        armIdle(() => get().hideUi());
      },

      markError: () => {
        const item = get().queue[0];
        set({ videoStatus: "error" });
        if (item) void deleteVideo(get().keys, item.src);
        window.setTimeout(() => {
          if (get().queue[0]?.src === item?.src && get().queue[0]?.start === item?.start) get().next();
        }, 500);
      },

      replayVault: (item) => {
        const rest = get().queue.filter((v) => v.src !== item.src);
        set({
          queue: [item, ...rest],
          panel: null,
          videoStatus: "loading",
          uiHidden: false,
        });
        armIdle(() => get().hideUi());
      },
    }),
    {
      name: "superfli-v18",
      partialize: (s) => ({
        userHash: s.userHash,
        coins: s.coins,
        keys: s.keys,
        vault: s.vault,
        likedSrcs: s.likedSrcs,
        comments: s.comments,
        gifts: s.gifts,
      }),
    },
  ),
);
