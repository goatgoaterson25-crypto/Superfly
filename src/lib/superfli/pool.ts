import type { PoolEntry, VideoItem, VideoSource } from "./types";

type Master = {
  src: string;
  query: string;
  duration: number;
  window: number;
  step: number;
};

const AUDIO_MASTERS: Master[] = [
  {
    src: "https://download.blender.org/durian/trailer/sintel_trailer-480p.mp4",
    query: "sintel",
    duration: 48,
    window: 8,
    step: 4,
  },
  {
    src: "https://download.blender.org/durian/trailer/sintel_trailer-720p.mp4",
    query: "sintel hq",
    duration: 48,
    window: 8,
    step: 5,
  },
  {
    src: "https://raw.githubusercontent.com/bower-media-samples/big-buck-bunny-480p-30s/master/video.mp4",
    query: "bunny",
    duration: 28,
    window: 8,
    step: 4,
  },
  {
    src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    query: "flora",
    duration: 0,
    window: 0,
    step: 0,
  },
  {
    src: "https://filesamples.com/samples/video/mp4/sample_960x400_ocean_with_audio.mp4",
    query: "ocean",
    duration: 0,
    window: 0,
    step: 0,
  },
  {
    src: "https://filesamples.com/samples/video/mp4/sample_1280x720_surfing_with_audio.mp4",
    query: "surf",
    duration: 0,
    window: 0,
    step: 0,
  },
  {
    src: "https://www.learningcontainer.com/wp-content/uploads/2020/05/sample-mp4-file.mp4",
    query: "sample",
    duration: 0,
    window: 0,
    step: 0,
  },
];

const BADGE_SETS: Array<VideoItem["badges"]> = [
  ["MP4://DARK", "TOR", "LIVE", "REC", "AUDIO"],
  ["MP4://RAW", "LIVE", "IPFS", "TOR", "POOL"],
  ["SOUND://ON", "TOR", "NODE", "LIVE", "HQ"],
  ["MP4://∞", "TOR", "SAINT", "PLAYING", "FREE"],
];

export function randomItem<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)]!;
}

export function randomHash(): string {
  return `0x${Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, "0")}a0`;
}

export function randomOnion(): string {
  return `${Math.random().toString(36).slice(2, 8)}...onion`;
}

export function mintUserHash(): string {
  const bytes = new Uint8Array(6);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return `0x${Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")}`;
}

export function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

let seq = 0;

export function mintVideo(entry: PoolEntry): VideoItem {
  seq += 1;
  const node = randomHash();
  const badges = randomItem(BADGE_SETS);
  return {
    ...entry,
    id: `${seq}-${node}-${entry.start ?? 0}`,
    idx: seq,
    title: `SUPERFLY_${seq}_LEAK // ${entry.source} // ${entry.query} // ${node}`,
    node,
    likes: 400 + Math.floor(Math.random() * 300),
    dupes: 100 + Math.floor(Math.random() * 120),
    peers: 140 + Math.floor(Math.random() * 20),
    badges: [...badges] as VideoItem["badges"],
  };
}

let deckPhase = 0;

export function audioDeck(): PoolEntry[] {
  const shift = deckPhase % 4;
  deckPhase += 1;
  const entries: PoolEntry[] = [];
  for (const master of AUDIO_MASTERS) {
    if (!master.duration) {
      entries.push({ src: master.src, source: "FALLBACK", query: master.query });
      continue;
    }
    for (let t = shift; t + master.window <= master.duration; t += master.step) {
      entries.push({
        src: master.src,
        source: "FALLBACK",
        query: `${master.query} ${t}s`,
        start: t,
        end: t + master.window,
      });
    }
  }
  return shuffle(entries);
}

export const FALLBACK_POOL: PoolEntry[] = audioDeck();

export function buildInitialPool(extra: PoolEntry[] = []): PoolEntry[] {
  const merged = [...extra, ...audioDeck()];
  const seen = new Set<string>();
  const unique: PoolEntry[] = [];
  for (const item of merged) {
    const key = `${item.src}@${item.start ?? 0}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  return shuffle(unique);
}

export function sourceLabel(source: VideoSource): string {
  return source;
}
