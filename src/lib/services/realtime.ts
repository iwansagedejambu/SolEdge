export type RealtimeMessage =
  | { type: "CONNECTED"; timestamp: string }
  | { type: "WALLET_TRADE"; wallet: string; token: string; side: "buy" | "sell"; amountUsd: number }
  | { type: "SCORE_UPDATED"; wallet: string; score: number; winrateAll: number };

export function encodeRealtimeMessage(message: RealtimeMessage) {
  return JSON.stringify(message);
}
