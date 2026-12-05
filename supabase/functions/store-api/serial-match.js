export type SerialMatchType = "EXACT" | "RANGE" | null;

const normalizeSerial = (value: string): string =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, "");

const splitSerial = (value: string): { prefix: string; number: number } | null => {
  const match = normalizeSerial(value).match(/^([A-Z0-9]*[A-Z])(\d+)$/);
  return match ? { prefix: match[1], number: Number(match[2]) } : null;
};

export function serialMatchType(reference: string, actual: string): SerialMatchType {
  const query = normalizeSerial(actual);
  const exact = normalizeSerial(reference);
  if (query === exact) return "EXACT";

  const actualSerial = splitSerial(actual);
  if (!actualSerial) return null;

  for (const segment of String(reference).toUpperCase().split(/[;,؛]/).map(x => x.trim()).filter(Boolean)) {
    const openRange = segment.match(/^([A-Z0-9]*[A-Z])(\d+)\s*-\s*UP$/);
    if (openRange && actualSerial.prefix === openRange[1] &&
        actualSerial.number >= Number(openRange[2])) return "RANGE";

    const closedRange = segment.match(/^([A-Z0-9]*[A-Z])(\d+)\s*-\s*([A-Z0-9]*[A-Z])?(\d+)$/);
    if (closedRange) {
      const lowerPrefix = closedRange[1];
      const upperPrefix = closedRange[3] || lowerPrefix;
      if (actualSerial.prefix !== lowerPrefix || actualSerial.prefix !== upperPrefix) continue;
      const lower = Number(closedRange[2]), upper = Number(closedRange[4]);
      if (actualSerial.number >= Math.min(lower, upper) &&
          actualSerial.number <= Math.max(lower, upper)) return "RANGE";
    }

    if (query === normalizeSerial(segment)) return "EXACT";
  }
  return null;
}
