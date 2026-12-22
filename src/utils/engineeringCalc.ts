export interface BlockworkInput {
  lengthM: number;
  heightM: number;
  deductionSqm: number;
  wastePct: 0 | 5 | 10;
}

export interface BlockworkResult {
  grossArea: number;
  netArea: number;
  baseBlocks: number;
  totalBlocks: number;
}

export interface ConcreteInput {
  lengthM: number;
  widthM: number;
  depthM: number;
  includeWaste: boolean;
}

export interface ConcreteResult {
  baseVolume: number;
  wasteVolume: number;
  totalVolume: number;
  estimatedBags: number;
}

export interface ParsedStat {
  isNumeric: boolean;
  target: number;
  decimals: number;
  suffix: string;
  raw: string;
}

export const BLOCKS_PER_SQM = 12.5;

/**
 * Computes net wall area and estimated masonry block count (12.5 blocks/m²).
 */
export function calculateBlockwork(input: BlockworkInput): BlockworkResult {
  const length = Number.isFinite(input.lengthM) ? Math.max(0, input.lengthM) : 0;
  const height = Number.isFinite(input.heightM) ? Math.max(0, input.heightM) : 0;
  const deduction = Number.isFinite(input.deductionSqm) ? Math.max(0, input.deductionSqm) : 0;

  const grossArea = length * height;
  const netArea = Math.max(0, grossArea - deduction);
  const baseBlocks = netArea * BLOCKS_PER_SQM;
  const rawTotalBlocks = baseBlocks * (1 + input.wastePct / 100);
  const totalBlocks = rawTotalBlocks > 0 ? Math.ceil(rawTotalBlocks - 1e-9) : 0;

  return {
    grossArea,
    netArea,
    baseBlocks,
    totalBlocks,
  };
}

/**
 * Computes concrete volume in m³ with optional 10% waste buffer and rough 1:2:4 cement bag count.
 */
export function calculateConcreteVolume(input: ConcreteInput): ConcreteResult {
  const length = Number.isFinite(input.lengthM) ? Math.max(0, input.lengthM) : 0;
  const width = Number.isFinite(input.widthM) ? Math.max(0, input.widthM) : 0;
  const depth = Number.isFinite(input.depthM) ? Math.max(0, input.depthM) : 0;

  const baseVolume = length * width * depth;
  const wasteVolume = input.includeWaste ? baseVolume * 0.1 : 0;
  const totalVolume = baseVolume + wasteVolume;
  // Nominal 1:2:4 mix: dry factor 1.54, 1/7 cement fraction, 0.035 m³ per 50kg bag
  const rawBags = (totalVolume * 1.54 * (1 / 7)) / 0.035;
  const estimatedBags = totalVolume > 0 ? Math.ceil(rawBags - 1e-9) : 0;

  return {
    baseVolume,
    wasteVolume,
    totalVolume,
    estimatedBags,
  };
}

/**
 * Parses display stat strings like "53+", "1,691+", "2.2K+", or "UoD" for animated counters.
 */
export function parseStatValue(raw: string): ParsedStat {
  const cleaned = raw.trim();
  const match = cleaned.match(/^([0-9,]+(?:\.[0-9]+)?)(.*)$/);
  if (!match) {
    return { isNumeric: false, target: 0, decimals: 0, suffix: '', raw: cleaned };
  }
  const numStr = match[1].replace(/,/g, '');
  const target = Number(numStr);
  if (!Number.isFinite(target)) {
    return { isNumeric: false, target: 0, decimals: 0, suffix: '', raw: cleaned };
  }
  const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
  return {
    isNumeric: true,
    target,
    decimals,
    suffix: match[2],
    raw: cleaned,
  };
}

export function formatCounterValue(value: number, parsed: ParsedStat): string {
  if (!parsed.isNumeric) return parsed.raw;
  if (parsed.decimals > 0) {
    return `${value.toFixed(parsed.decimals)}${parsed.suffix}`;
  }
  return `${Math.round(value).toLocaleString('en-US')}${parsed.suffix}`;
}
