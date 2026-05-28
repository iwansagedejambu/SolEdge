import type { NormalizedTrade, RawTransactionSnapshot } from "@/server/intelligence/types";

type ParsedSwap = {
  token: string;
  side: "buy" | "sell";
  amountToken: number;
  amountUsd: number;
  priceUsd: number;
};

type HeliusPayload = {
  signature?: string;
  timestamp?: number;
  events?: {
    swap?: {
      tokenInputs?: HeliusSwapTokenAmount[];
      tokenOutputs?: HeliusSwapTokenAmount[];
      nativeInput?: { amount?: number };
      nativeOutput?: { amount?: number };
    };
  };
};

type HeliusSwapTokenAmount = {
  mint?: string;
  tokenAmount?: number;
  rawTokenAmount?: {
    decimals?: number;
    tokenAmount?: string;
  };
};

const STABLECOIN_MINTS = new Set([
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",
]);

export function parseHeliusSwap(snapshot: RawTransactionSnapshot): NormalizedTrade[] {
  const payload = snapshot.payload as HeliusPayload;
  const swap = payload.events?.swap;

  if (!swap) {
    return [];
  }

  const parsed = inferSwap(snapshot.wallet, payload.signature ?? snapshot.signature, swap);

  if (!parsed) {
    return [];
  }

  return [
    {
      wallet: snapshot.wallet,
      token: parsed.token,
      side: parsed.side,
      amountToken: parsed.amountToken,
      amountUsd: parsed.amountUsd,
      priceUsd: parsed.priceUsd,
      txHash: snapshot.signature,
      timestamp: new Date((snapshot.blockTime ?? payload.timestamp ?? Date.now() / 1000) * 1000),
      status: parsed.amountUsd > 1 ? "open" : "ignored",
    },
  ];
}

function inferSwap(_wallet: string, _signature: string, swap: NonNullable<HeliusPayload["events"]>["swap"]): ParsedSwap | null {
  const tokenInput = swap?.tokenInputs?.find((input) => input.mint && tokenAmount(input) > 0);
  const tokenOutput = swap?.tokenOutputs?.find((output) => output.mint && tokenAmount(output) > 0);
  const nativeInputSol = lamportsToSol(swap?.nativeInput?.amount ?? 0);
  const nativeOutputSol = lamportsToSol(swap?.nativeOutput?.amount ?? 0);

  const estimatedSolPriceUsd = 150;

  if (tokenOutput && nativeInputSol > 0) {
    const amountUsd = nativeInputSol * estimatedSolPriceUsd;
    return {
      token: tokenOutput.mint!,
      side: "buy",
      amountToken: tokenAmount(tokenOutput),
      amountUsd,
      priceUsd: amountUsd / tokenAmount(tokenOutput),
    };
  }

  if (tokenInput && nativeOutputSol > 0) {
    const amountUsd = nativeOutputSol * estimatedSolPriceUsd;
    return {
      token: tokenInput.mint!,
      side: "sell",
      amountToken: tokenAmount(tokenInput),
      amountUsd,
      priceUsd: amountUsd / tokenAmount(tokenInput),
    };
  }

  if (tokenInput && tokenOutput && isStablecoin(tokenInput.mint) && !isStablecoin(tokenOutput.mint)) {
    const amountUsd = tokenAmount(tokenInput);
    const outputAmount = tokenAmount(tokenOutput);

    return {
      token: tokenOutput.mint!,
      side: "buy",
      amountToken: outputAmount,
      amountUsd,
      priceUsd: amountUsd / outputAmount,
    };
  }

  if (tokenInput && tokenOutput && !isStablecoin(tokenInput.mint) && isStablecoin(tokenOutput.mint)) {
    const amountUsd = tokenAmount(tokenOutput);
    const inputAmount = tokenAmount(tokenInput);

    return {
      token: tokenInput.mint!,
      side: "sell",
      amountToken: inputAmount,
      amountUsd,
      priceUsd: amountUsd / inputAmount,
    };
  }

  return null;
}

function lamportsToSol(lamports: number) {
  return lamports / 1_000_000_000;
}

function tokenAmount(token: HeliusSwapTokenAmount) {
  if (typeof token.tokenAmount === "number") {
    return token.tokenAmount;
  }

  const rawAmount = Number(token.rawTokenAmount?.tokenAmount ?? 0);
  const decimals = token.rawTokenAmount?.decimals ?? 0;

  return rawAmount / 10 ** decimals;
}

function isStablecoin(mint: string | undefined) {
  return Boolean(mint && STABLECOIN_MINTS.has(mint));
}
