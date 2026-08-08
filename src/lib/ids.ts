let counter = 0;

/** Sequential-ish unique id generator; fine for a client-only mock dataset. */
export function generateId(prefix: string): string {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}${counter.toString(36)}`;
}

export function generateTransactionNumber(sequence: number, date: Date): string {
  const y = date.getFullYear().toString().slice(2);
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  return `TXN-${y}${m}${d}-${sequence.toString().padStart(4, '0')}`;
}