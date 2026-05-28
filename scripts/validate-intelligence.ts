import { reconstructClosedPositions } from "../src/server/intelligence/position-engine";
import { calculateWalletScore } from "../src/server/intelligence/scoring";
import { sampleTrades, sampleWallet } from "../src/server/intelligence/sample";

const closedPositions = reconstructClosedPositions(sampleTrades);
const score = calculateWalletScore(
  sampleWallet,
  closedPositions,
  {
    minClosedTrades: 50,
    minVolumeUsd: 10000,
    minActiveDays: 14,
  },
  new Date("2026-05-28T00:00:00.000Z"),
);

if (closedPositions.length !== 2) {
  throw new Error(`Expected 2 closed positions, got ${closedPositions.length}`);
}

if (score.winrateAll !== 50) {
  throw new Error(`Expected 50% winrate, got ${score.winrateAll}`);
}

if (score.qualified) {
  throw new Error("Sample wallet should not qualify because it has fewer than 50 closed trades");
}

console.log(
  JSON.stringify(
    {
      closedPositions: closedPositions.length,
      winrateAll: score.winrateAll,
      qualified: score.qualified,
      disqualificationReason: score.disqualificationReason,
    },
    null,
    2,
  ),
);
