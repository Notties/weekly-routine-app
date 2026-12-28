/** จัดรูปแบบจำนวนเงินบาท เช่น 1450 → "฿1,450" */
export function baht(n: number): string {
  return "฿" + Math.round(n).toLocaleString("en-US");
}

/** จัดรูปแบบน้ำหนัก เช่น 950 → "950 g" · 1600 → "1.6 กก." · 2000 → "2 กก." */
export function formatGrams(g: number): string {
  if (g < 1000) return `${Math.round(g)} g`;
  return `${(g / 1000).toFixed(1).replace(/\.0$/, "")} กก.`;
}
