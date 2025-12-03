export function estimateReadingTimeMs(text: string, wordsPerMinute = 100) {
  const words = text.trim().split(/\s+/).length;
  const minutes = words / wordsPerMinute;
  return Math.round(minutes * 60_000); // -> ms
}
