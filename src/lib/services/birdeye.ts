import { BirdeyeClient } from "@/server/providers/birdeye";

export async function fetchHistoricalPrice(token: string, timestamp: Date) {
  return new BirdeyeClient().getHistoricalPrice(token, timestamp);
}
