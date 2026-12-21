export type VideoSource = "MIXKIT" | "PEXELS" | "PIXABAY" | "COVERR" | "FALLBACK";

export type PoolEntry = {
  src: string;
  source: VideoSource;
  query: string;
  start?: number;
  end?: number;
};

export type VideoItem = PoolEntry & {
  id: string;
  idx: number;
  title: string;
  node: string;
  likes: number;
  dupes: number;
  peers: number;
  badges: [string, string, string, string, string];
};

export type ChatMessage = {
  id: string;
  body: string;
  userHash: string;
  ts: number;
};

export type GiftKind = "digital" | "food";

export type GiftDef = {
  id: string;
  label: string;
  kind: GiftKind;
  coins: number;
  usd: number;
  fee: number;
  vendor?: string;
};

export type GiftRecord = {
  id: string;
  defId: string;
  label: string;
  kind: GiftKind;
  coins: number;
  costUsd: number;
  fee: number;
  vendor?: string;
  senderHash: string;
  recipientHash: string;
  status: "pending" | "sent";
  doorDashVerified: boolean;
  ts: number;
};

export type ApiKeys = {
  pexels: string;
  pixabay: string;
  supabaseUrl: string;
  supabaseKey: string;
};

export type Panel = "chat" | "dash" | null;

export type FlashKind = "destroyed" | "vaulted" | null;
