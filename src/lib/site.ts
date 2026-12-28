// ข้อมูลเว็บสำหรับ title, การแชร์ลิงก์ และ search engine — แก้ที่นี่ที่เดียว

export const SITE_NAME = "Weekly Routine";
export const SITE_TITLE = "Weekly Routine · จัดตารางฟิตเนสและอาหารทั้งสัปดาห์";
export const SITE_DESCRIPTION =
  "แอปวางแผนออกกำลังกาย มื้ออาหาร และรายการซื้อของทั้งสัปดาห์ คิดเป้าแคลอรี่กับโปรตีนให้ตามร่างกายคุณ ใช้ฟรี ไม่ต้องสมัคร ข้อมูลอยู่ในเครื่องคุณเท่านั้น";

/**
 * ที่อยู่เว็บจริง: ตั้งเองด้วย SITE_URL หรือปล่อยให้ Vercel บอกโดเมนหลักของโปรเจกต์
 * (fork ไป deploy เองก็ได้ลิงก์ของตัวเอง ไม่ต้องแก้โค้ด)
 */
export function resolveSiteUrl(env: Record<string, string | undefined>): string {
  if (env.SITE_URL) return env.SITE_URL.replace(/\/+$/, "");
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const SITE_URL = resolveSiteUrl(process.env);
