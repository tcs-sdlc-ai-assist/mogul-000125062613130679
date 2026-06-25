// ─── BigNumber Arithmetic (log-space safe) ─────────────────────────
import type { BigNumber, NumberNotation } from './types';

/** A BigNumber representing zero. */
export const ZERO: BigNumber = { mantissa: 0, exponent: 0 };

// ─── Helpers ────────────────────────────────────────────────────────

/** Normalize so mantissa is in [1, 10) or exactly 0. */
export function normalize(bn: BigNumber): BigNumber {
  if (bn.mantissa === 0) return { mantissa: 0, exponent: 0 };

  let { mantissa, exponent } = bn;

  // Handle negative mantissa
  const sign = mantissa < 0 ? -1 : 1;
  mantissa = Math.abs(mantissa);

  while (mantissa >= 10) {
    mantissa /= 10;
    exponent += 1;
  }
  while (mantissa < 1 && mantissa > 0) {
    mantissa *= 10;
    exponent -= 1;
  }

  return { mantissa: sign * mantissa, exponent };
}

// ─── Arithmetic ─────────────────────────────────────────────────────

/** Add two BigNumbers. */
export function add(a: BigNumber, b: BigNumber): BigNumber {
  if (a.mantissa === 0) return normalize(b);
  if (b.mantissa === 0) return normalize(a);

  // Align to the larger exponent
  if (a.exponent > b.exponent) {
    const diff = a.exponent - b.exponent;
    // If the difference is too large, the smaller number is negligible
    if (diff > 15) return normalize(a);
    const alignedB = b.mantissa / Math.pow(10, diff);
    return normalize({ mantissa: a.mantissa + alignedB, exponent: a.exponent });
  } else {
    const diff = b.exponent - a.exponent;
    if (diff > 15) return normalize(b);
    const alignedA = a.mantissa / Math.pow(10, diff);
    return normalize({ mantissa: alignedA + b.mantissa, exponent: b.exponent });
  }
}

/** Subtract b from a. */
export function subtract(a: BigNumber, b: BigNumber): BigNumber {
  if (b.mantissa === 0) return normalize(a);
  if (a.mantissa === 0) return normalize({ mantissa: -b.mantissa, exponent: b.exponent });

  if (a.exponent > b.exponent) {
    const diff = a.exponent - b.exponent;
    if (diff > 15) return normalize(a);
    const alignedB = b.mantissa / Math.pow(10, diff);
    return normalize({ mantissa: a.mantissa - alignedB, exponent: a.exponent });
  } else {
    const diff = b.exponent - a.exponent;
    if (diff > 15) return normalize({ mantissa: -b.mantissa, exponent: b.exponent });
    const alignedA = a.mantissa / Math.pow(10, diff);
    return normalize({ mantissa: alignedA - b.mantissa, exponent: b.exponent });
  }
}

/** Multiply two BigNumbers. */
export function multiply(a: BigNumber, b: BigNumber): BigNumber {
  if (a.mantissa === 0 || b.mantissa === 0) return { mantissa: 0, exponent: 0 };
  return normalize({
    mantissa: a.mantissa * b.mantissa,
    exponent: a.exponent + b.exponent,
  });
}

/** Compare a and b. Returns -1, 0, or 1. */
export function compare(a: BigNumber, b: BigNumber): -1 | 0 | 1 {
  const na = normalize(a);
  const nb = normalize(b);

  // Handle zeros
  if (na.mantissa === 0 && nb.mantissa === 0) return 0;
  if (na.mantissa === 0) return nb.mantissa > 0 ? -1 : 1;
  if (nb.mantissa === 0) return na.mantissa > 0 ? 1 : -1;

  // Handle different signs
  if (na.mantissa > 0 && nb.mantissa < 0) return 1;
  if (na.mantissa < 0 && nb.mantissa > 0) return -1;

  const sign = na.mantissa > 0 ? 1 : -1;

  // Compare exponents first
  if (na.exponent > nb.exponent) return sign === 1 ? 1 : -1;
  if (na.exponent < nb.exponent) return sign === 1 ? -1 : 1;

  // Same exponent, compare mantissa
  if (Math.abs(na.mantissa) > Math.abs(nb.mantissa)) return sign === 1 ? 1 : -1;
  if (Math.abs(na.mantissa) < Math.abs(nb.mantissa)) return sign === 1 ? -1 : 1;

  return 0;
}

/** Check if a BigNumber is zero. */
export function isZero(bn: BigNumber): boolean {
  return bn.mantissa === 0;
}

// ─── Conversions ────────────────────────────────────────────────────

/** Convert a JS number to a BigNumber. */
export function fromNumber(n: number): BigNumber {
  if (n === 0) return { mantissa: 0, exponent: 0 };
  const sign = n < 0 ? -1 : 1;
  const abs = Math.abs(n);
  const exp = Math.floor(Math.log10(abs));
  const mantissa = sign * (abs / Math.pow(10, exp));
  return normalize({ mantissa, exponent: exp });
}

/** Convert a BigNumber to a JS number (may lose precision for large values). */
export function toNumber(bn: BigNumber): number {
  if (bn.mantissa === 0) return 0;
  // For very large exponents, return Infinity to avoid overflow
  if (bn.exponent > 308) return bn.mantissa > 0 ? Infinity : -Infinity;
  if (bn.exponent < -324) return 0;
  return bn.mantissa * Math.pow(10, bn.exponent);
}

// ─── Formatting ─────────────────────────────────────────────────────

const SUFFIXES: string[] = [
  '', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc',
  'UDc', 'DDc', 'TDc', 'QaDc', 'QiDc', 'SxDc', 'SpDc', 'OcDc', 'NoDc',
  'Vg', 'UVg',
];

/** Format a BigNumber for display. */
export function format(bn: BigNumber, notation: NumberNotation = 'suffix'): string {
  const n = normalize(bn);

  if (n.mantissa === 0) return '0';

  if (notation === 'scientific') {
    return `${n.mantissa.toFixed(2)}e+${n.exponent}`;
  }

  // Suffix notation: group by every 3 exponents
  const suffixIndex = Math.floor(n.exponent / 3);

  if (suffixIndex < 0) {
    // Very small numbers, just show the decimal
    return toNumber(n).toFixed(2);
  }

  if (suffixIndex >= SUFFIXES.length) {
    // Fall back to scientific for extremely large numbers
    return `${n.mantissa.toFixed(2)}e+${n.exponent}`;
  }

  const remainder = n.exponent % 3;
  const displayValue = n.mantissa * Math.pow(10, remainder);
  const suffix = SUFFIXES[suffixIndex];

  if (suffix === '') {
    // No suffix needed for small numbers
    return displayValue.toFixed(2);
  }

  return `${displayValue.toFixed(2)}${suffix}`;
}
