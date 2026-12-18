/**
 * "4–7 Seater" → "Typical capacity: 4–7 passengers". Anything that is not
 * a "<range> Seater" label is shown as it is, so a new wording from the
 * backend still reads sensibly.
 */
export function formatCapacity(seats: string): string {
  const match = /^(.+?)\s+seater$/i.exec(seats.trim());
  return match
    ? `Typical capacity: ${match[1]} passengers`
    : `Typical capacity: ${seats.trim()}`;
}
