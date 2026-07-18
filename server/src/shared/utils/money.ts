const DEFAULT_DECIMALS = 2;
/** Extra fraction digits for numeric inputs; must exceed target decimals to avoid double rounding. */
const PARSE_FRACTION_DIGITS = 15;

/** Stable decimal string for money parsing (integers skip float math entirely). */
function numberToDecimalString(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new Error('Invalid amount');
  }

  if (Number.isInteger(amount)) {
    return String(amount);
  }

  return amount.toFixed(PARSE_FRACTION_DIGITS).replace(/\.?0+$/, '');
}

function parseDecimalStringToMinorUnits(raw: string, decimals: number): number {
  const normalized = raw.trim();
  if (!normalized || !/^\d+(\.\d+)?$/.test(normalized)) {
    throw new Error('Invalid amount');
  }

  const [wholePart, fractionPart = ''] = normalized.split('.');
  const padded = fractionPart.padEnd(decimals + 1, '0');
  const kept = padded.slice(0, decimals);
  const roundDigit = padded.charAt(decimals);

  let minor = Number(wholePart) * 10 ** decimals + Number(kept || '0');
  if (roundDigit >= '5') {
    minor += 1;
  }

  return minor;
}

/** Parse a money value into integer minor units (e.g. cents) with half-up rounding. */
export function parseMoneyToMinorUnits(value: number | string, decimals = DEFAULT_DECIMALS): number {
  const raw = typeof value === 'string' ? value.trim() : numberToDecimalString(value);
  return parseDecimalStringToMinorUnits(raw, decimals);
}

export function formatMinorUnits(minorUnits: number, decimals = DEFAULT_DECIMALS): string {
  if (!Number.isFinite(minorUnits) || minorUnits < 0) {
    throw new Error('Invalid amount');
  }

  const factor = 10 ** decimals;
  const whole = Math.floor(minorUnits / factor);
  const fraction = minorUnits % factor;
  return `${whole}.${String(fraction).padStart(decimals, '0')}`;
}

/** Format a money value as a fixed-decimal string without binary float rounding drift. */
export function formatMoneyAmount(value: number | string, decimals = DEFAULT_DECIMALS): string {
  const minor = parseMoneyToMinorUnits(value, decimals);
  return formatMinorUnits(minor, decimals);
}
