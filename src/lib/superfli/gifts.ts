import type { GiftDef } from "./types";

export const GIFT_DEFS: GiftDef[] = [
  { id: "c10", label: "SIGNAL", kind: "digital", coins: 10, usd: 1, fee: 0.09 },
  { id: "c50", label: "BURST", kind: "digital", coins: 50, usd: 5, fee: 0.09 },
  { id: "c200", label: "UPLINK", kind: "digital", coins: 200, usd: 20, fee: 0.09 },
  { id: "c1000", label: "RARE", kind: "digital", coins: 1000, usd: 100, fee: 0.09 },
  {
    id: "taco",
    label: "TACO RUN",
    kind: "food",
    coins: 0,
    usd: 15,
    fee: 0.25,
    vendor: "DoorDash",
  },
  {
    id: "pizza",
    label: "PIZZA DROP",
    kind: "food",
    coins: 0,
    usd: 18,
    fee: 0.25,
    vendor: "DoorDash",
  },
  {
    id: "ramen",
    label: "RAMEN",
    kind: "food",
    coins: 0,
    usd: 16,
    fee: 0.25,
    vendor: "Uber Eats",
  },
];

export function feeLabel(fee: number): string {
  return fee === 0.25 ? "25% SAINT FEE" : "9% SAINT FEE";
}

export function coinCost(def: GiftDef): number {
  if (def.kind === "digital") return def.coins;
  return Math.round(def.usd * 10);
}
