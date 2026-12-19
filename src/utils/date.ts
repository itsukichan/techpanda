// 2026年12月19日
export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Tokyo",
  });
}

// 2026-12-19（<time datetime> と、ターミナル風の表示に使う）
export function isoDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
}
