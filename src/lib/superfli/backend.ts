import type { ApiKeys, ChatMessage, GiftRecord, PoolEntry, VideoItem } from "./types";

function liveKeys(keys: ApiKeys): { url: string; key: string } | null {
  const url = keys.supabaseUrl.trim();
  const key = keys.supabaseKey.trim();
  if (!url.includes("supabase.co") || url.includes("YOUR_PROJECT") || key.length < 20) {
    return null;
  }
  return { url: url.replace(/\/$/, ""), key };
}

async function rest(
  keys: ApiKeys,
  table: string,
  init: RequestInit & { query?: string },
): Promise<Response | null> {
  const live = liveKeys(keys);
  if (!live) return null;
  const { query, ...restInit } = init;
  try {
    return await fetch(`${live.url}/rest/v1/${table}${query ?? ""}`, {
      ...restInit,
      headers: {
        apikey: live.key,
        Authorization: `Bearer ${live.key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
        ...(restInit.headers ?? {}),
      },
    });
  } catch {
    return null;
  }
}

export function isSupabaseLive(keys: ApiKeys): boolean {
  return liveKeys(keys) !== null;
}

export async function upsertVideo(keys: ApiKeys, item: VideoItem): Promise<void> {
  await rest(keys, "videos", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      src: item.src,
      source: item.source,
      query: item.query,
      ok: true,
    }),
  });
}

export async function deleteVideo(keys: ApiKeys, src: string): Promise<void> {
  await rest(keys, "videos", {
    method: "DELETE",
    query: `?src=eq.${encodeURIComponent(src)}`,
  });
}

export async function insertLike(keys: ApiKeys, item: VideoItem, userHash: string): Promise<void> {
  await rest(keys, "likes", {
    method: "POST",
    headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify({
      video_idx: item.idx,
      video_src: item.src,
      user_hash: userHash,
    }),
  });
}

export async function insertComment(
  keys: ApiKeys,
  msg: ChatMessage,
): Promise<void> {
  await rest(keys, "comments", {
    method: "POST",
    body: JSON.stringify({
      id: msg.id,
      body: msg.body,
      user_hash: msg.userHash,
    }),
  });
}

export async function insertGift(keys: ApiKeys, gift: GiftRecord): Promise<void> {
  await rest(keys, "gifts", {
    method: "POST",
    body: JSON.stringify({
      id: gift.id,
      emoji: gift.label,
      coins: gift.coins,
      cost_usd: gift.costUsd,
      type: gift.kind,
      vendor: gift.vendor ?? null,
      sender_hash: gift.senderHash,
      recipient_hash: gift.recipientHash,
      status: gift.status,
      door_dash_verified: gift.doorDashVerified,
    }),
  });
}

export async function fetchPexels(key: string, query: string, perPage = 8): Promise<PoolEntry[]> {
  if (!key.trim()) return [];
  try {
    const res = await fetch(
      `https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&per_page=${perPage}`,
      { headers: { Authorization: key.trim() } },
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      videos?: Array<{
        video_files?: Array<{ link?: string; quality?: string; file_type?: string; width?: number }>;
      }>;
    };
    const out: PoolEntry[] = [];
    for (const video of data.videos ?? []) {
      const files = video.video_files ?? [];
      const hd =
        files.find((f) => f.quality === "hd" && f.link?.includes(".mp4")) ??
        files.find((f) => f.link?.includes(".mp4")) ??
        files[0];
      if (hd?.link) out.push({ src: hd.link, source: "PEXELS", query });
    }
    return out;
  } catch {
    return [];
  }
}

export async function fetchPixabay(key: string, query: string, perPage = 8): Promise<PoolEntry[]> {
  if (!key.trim()) return [];
  try {
    const res = await fetch(
      `https://pixabay.com/api/videos/?key=${encodeURIComponent(key.trim())}&q=${encodeURIComponent(query)}&per_page=${perPage}&safesearch=true`,
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      hits?: Array<{ videos?: { large?: { url?: string }; medium?: { url?: string } } }>;
    };
    const out: PoolEntry[] = [];
    for (const hit of data.hits ?? []) {
      const url = hit.videos?.large?.url ?? hit.videos?.medium?.url;
      if (url) out.push({ src: url, source: "PIXABAY", query });
    }
    return out;
  } catch {
    return [];
  }
}

export async function loadFreeVideoApis(keys: ApiKeys): Promise<PoolEntry[]> {
  const queries = ["dirt bike", "skateboard", "bmx"];
  const tasks: Promise<PoolEntry[]>[] = [];
  if (keys.pexels.trim()) {
    for (const q of queries) tasks.push(fetchPexels(keys.pexels, q, 6));
  }
  if (keys.pixabay.trim()) {
    for (const q of [...queries, "kitten"]) tasks.push(fetchPixabay(keys.pixabay, q, 6));
  }
  const nested = await Promise.all(tasks);
  return nested.flat();
}
