// API tarihi "GG-AA-YYYY" verir ve bekler; input type="date" ise "YYYY-AA-GG" ister.

// API → kutu: "15-10-2026" → "2026-10-15"
export function apiToInputDate(date: string): string {
  return date.split("-").reverse().join("-");
}

// Kutu → API: "2026-10-15" → "15-10-2026"
export function inputToApiDate(date: string): string {
  return date.split("-").reverse().join("-");
}

// Ekranda gösterim: "15-10-2026" → "15 Ekim 2026"
export function formatDate(date: string): string {
  const [day, month, year] = date.split("-").map(Number);
  if (!day || !month || !year) return date;
  return new Date(year, month - 1, day).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
