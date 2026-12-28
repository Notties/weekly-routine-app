import type { CatalogItem } from "./types";

// ───────────────────────────────────────────────────────────
// คลังวัตถุดิบ — qty บอกยี่ห้อ/แพ็กที่ Makro · price อิงราคา Makro โดยประมาณ
// macrosPer100g = มาโครต่อ 100 ก. (อ้างค่ามาตรฐาน ปรับตามฉลากจริงได้)
// storage = โซนเก็บ + วิธีเก็บ + อายุ (แสดงในส่วน "แบ่งเก็บ" ของแท็บซื้อของ)
// หน่วยเทียบ: ไข่ 1 ฟอง ≈ 50 ก. · กล้วย 1 ลูก ≈ 100 ก. · แอปเปิล 1 ลูก ≈ 150 ก.
//   ขนมปัง 1 แผ่น ≈ 30 ก. · นม 1 กล่อง 250 มล. ≈ 250 ก. · เวย์ 1 สกู๊ป ≈ 30 ก.
//   อัลมอนด์ 1 กำมือ ≈ 28 ก. · เนยถั่ว 1 ช้อนโต๊ะ ≈ 16 ก. · น้ำมัน 1 ช้อน (ดูดซับ) ≈ 5 ก.
// เนื้อสัตว์ = น้ำหนักดิบ · ข้าว = น้ำหนักสุก
// ───────────────────────────────────────────────────────────

export const ingredientCatalog: CatalogItem[] = [
  // ── โปรตีน ──
  // นมจืด — ฉลากนม UHT ไทยราว 3.2 g โปรตีน/100 มล. → 1 แก้ว 250 มล. ≈ 8 g (กล่องเล็ก 200 มล. ≈ 6 g)
  //   ราคา 1 ลิตรราว 45–50 บาท · กรีกโยเกิร์ตไม่หวาน 1 กก. ราว 250 บาท (ประมาณ เช็กแอป Makro ก่อนซื้อ)
  { name: "อกไก่", emoji: "🍗", packGrams: 3000, qty: "เอโร่ แช่แข็ง 3 กก.", price: 300, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 120, protein: 23, carb: 0, fat: 2.5 },
    storage: { zone: "freezer", note: "ชั่งแบ่งใส่ถุงซิปวันละถุงก่อนแช่ และเขียนชื่อวันบนถุง · ทุกคืนย้ายถุงของพรุ่งนี้ลงช่องแช่เย็นให้ละลายเอง (ห้ามละลายนอกตู้เย็น)", life: "หลายเดือน · ละลายแล้วใช้ใน 1–2 วัน" } },
  { name: "หมูสันใน", emoji: "🥩", packGrams: 1000, qty: "CP สันในหมู 1 กก.", price: 160, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 120, protein: 21, carb: 0, fat: 3.5 },
    storage: { zone: "freezer", note: "แบ่งใส่ถุงละมื้อแบบเดียวกับอกไก่ · ละลายในช่องแช่เย็นข้ามคืน", life: "หลายเดือน · ละลายแล้วใช้ใน 1–2 วัน" } },
  { name: "ไข่ไก่", emoji: "🥚", packGrams: 500, unit: { grams: 50, label: "ฟอง" }, qty: "แผง 10 ฟอง เบอร์ 2", price: 55, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 143, protein: 12.6, carb: 0.7, fat: 9.5 },
    storage: { zone: "fridge", note: "เก็บทั้งแผงไว้ชั้นในตู้ ไม่วางที่ประตูตู้ (อุณหภูมิขึ้นลงบ่อย) ไม่ต้องล้างก่อนเก็บ · ไข่ต้มสุกที่ยังไม่ปอกเปลือกเก็บได้ประมาณ 1 สัปดาห์", life: "3–5 สัปดาห์" } },
  { name: "เต้าหู้ไข่", emoji: "🧈", packGrams: 120, unit: { grams: 120, label: "หลอด" }, qty: "หลอด ~120 g", price: 15, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 82, protein: 6.8, carb: 2.5, fat: 5 },
    storage: { zone: "fridge", note: "แช่เย็นทั้งหลอด · เปิดแล้วใช้ให้หมดในมื้อนั้น", life: "ยังไม่เปิด: ตามฉลาก (ประมาณ 2–3 สัปดาห์)" } },
  { name: "กรีกโยเกิร์ต", emoji: "🥣", packGrams: 1000, qty: "กรีกโยเกิร์ตไม่หวาน 1 กก.", price: 250, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 60, protein: 10, carb: 4, fat: 0.5 },
    storage: { zone: "fridge", note: "วางชั้นบนหรือชั้นกลาง ปิดฝาสนิท ใช้ช้อนสะอาดตักทุกครั้ง", life: "เปิดแล้วประมาณ 1 สัปดาห์ (ดูวันหมดอายุข้างกระปุก)" } },
  { name: "นมจืด", emoji: "🥛", packGrams: 2000, unit: { grams: 250, label: "แก้ว" }, qty: "UHT รสจืด 1 ลิตร × 2 กล่อง", price: 95, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 60, protein: 3.2, carb: 4.8, fat: 3.3 },
    storage: { zone: "pantry", note: "นม UHT ที่ยังไม่เปิดวางนอกตู้ได้ · เปิดแล้วต้องแช่เย็นทันที", life: "เปิดแล้วเก็บในตู้เย็นได้ 3–4 วัน" } },
  // นมแคลเซียมสูง — แอนลีน UHT รสจืด 180 มล.: แคลเซียม 60% Thai RDI ≈ 480 มก./กล่อง (อ้างฉลาก/Makro PRO)
  { name: "นมแคลเซียมสูง", emoji: "🧃", packGrams: 2160, unit: { grams: 180, label: "กล่อง" }, qty: "แอนลีน UHT 180 มล. แพ็ก 12 กล่อง", price: 176, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 44, protein: 3.9, carb: 5.5, fat: 1 },
    storage: { zone: "pantry", note: "นม UHT ที่ยังไม่เปิดวางนอกตู้ได้ · แช่เย็นก่อนดื่มจะอร่อยกว่า", life: "ตามฉลาก (หลายเดือน)" } },
  { name: "เวย์โปรตีน", emoji: "🥤", packGrams: 2270, unit: { grams: 30, label: "สกู๊ป" }, qty: "ถัง 5 ปอนด์ (~2.27 กก.)", price: 2000, category: "โปรตีน", recurring: true, macrosPer100g: { kcal: 400, protein: 83, carb: 8, fat: 5 },
    storage: { zone: "pantry", note: "ปิดฝาให้แน่น เก็บที่แห้ง อย่าแช่ตู้เย็น เพราะความชื้นทำให้ผงจับเป็นก้อน", life: "หลายเดือน (ตามฉลาก)" } },

  // ── โปรตีนใหม่ (Makro · เช็กราคา 2026-11-14) · มาโครดิบต่อ 100 ก. อ้าง USDA FoodData Central ──
  // ปลาดอรี่ (เนื้อปลาแพนกาเซียส) — ราคา/แพ็กจาก Makro · NW 80% ของ 1 กก. · มาโครประมาณจาก USDA catfish/pangasius ดิบ
  { name: "ปลาดอรี่", emoji: "🐟", packGrams: 800, qty: "เนื้อปลาดอรี่แช่แข็ง 1 กก. (เนื้อสุทธิ 80%)", price: 110, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 90, protein: 15.2, carb: 0, fat: 3 },
    storage: { zone: "freezer", note: "แบ่งใส่ถุงซิปตามมื้อ · ละลายในช่องแช่เย็นข้ามคืน ซับน้ำให้แห้งก่อนทอดหรือย่าง", life: "หลายเดือน · ละลายแล้วใช้ใน 1 วัน" } }, // makro.pro 10400165 · 2026-11-14
  // ปลาซาบะ — USDA (Atlantic mackerel, raw): 205 kcal · P18.6 · F13.9
  { name: "ปลาซาบะ", emoji: "🐠", packGrams: 550, qty: "เอโร่ ปลาซาบะแล่แช่แข็ง 550 g", price: 229, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 205, protein: 18.6, carb: 0, fat: 13.9 },
    storage: { zone: "freezer", note: "แบ่งใส่ถุงละมื้อ · ละลายในช่องแช่เย็น และใช้ให้หมดภายในวัน เพราะกลิ่นคาวขึ้นเร็ว", life: "หลายเดือน · ละลายแล้วใช้ใน 1 วัน" } }, // makro.pro 237715 · 2026-11-14
  // แซลมอน — USDA (Atlantic salmon, farmed, raw): 208 kcal · P20.4 · F13.4
  { name: "แซลมอน", emoji: "🍣", packGrams: 1000, qty: "คิวเฟรช เนื้อแซลมอนแอตแลนติกแช่แข็ง 1 กก.", price: 329, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 208, protein: 20.4, carb: 0, fat: 13.4 },
    storage: { zone: "freezer", note: "แบ่งใส่ถุงละมื้อ ห่อให้แน่นไม่ให้โดนลมเย็นจนเนื้อแห้ง · ละลายในช่องแช่เย็นข้ามคืน", life: "หลายเดือน · ละลายแล้วใช้ใน 1 วัน" } }, // makro.pro 892101 · 2026-11-14
  // กุ้งปอกเปลือก — USDA (shrimp, raw): 85 kcal · P20.1 · F0.5
  { name: "กุ้งปอกเปลือก", emoji: "🦐", packGrams: 250, qty: "กุ้งขาวปอกเปลือกแช่แข็ง 250 g", price: 99, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 85, protein: 20.1, carb: 0.2, fat: 0.5 },
    storage: { zone: "freezer", note: "แบ่งใส่ถุงละมื้อ · ละลายในช่องแช่เย็นข้ามคืน ถ้ารีบให้แช่ทั้งถุงที่ปิดสนิทในน้ำเย็น อย่าวางทิ้งไว้นอกตู้", life: "หลายเดือน · ละลายแล้วใช้ในวันเดียว" } }, // makro.pro 361769 · 2026-11-14
  // หมึกกระดอง — USDA (squid, raw): 92 kcal · P15.6 · C3.1 · F1.4
  { name: "หมึกกระดอง", emoji: "🦑", packGrams: 1000, qty: "หมึกกระดองแช่แข็ง 1 กก.", price: 205, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 92, protein: 15.6, carb: 3.1, fat: 1.4 },
    storage: { zone: "freezer", note: "แบ่งใส่ถุงละมื้อ · ละลายในช่องแช่เย็น ซับให้แห้งก่อนผัด", life: "หลายเดือน · ละลายแล้วใช้ใน 1 วัน" } }, // makro.pro 119598 · 2026-11-14
  // สะโพกไก่ — USDA (chicken thigh, meat only, raw): 121 kcal · P19.7 · F4.1
  { name: "สะโพกไก่", emoji: "🍖", packGrams: 1000, qty: "สะโพกไก่เนื้อล้วน 1 กก.", price: 138, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 121, protein: 19.7, carb: 0, fat: 4.1 },
    storage: { zone: "freezer", note: "ลอกหนังและตัดมันออกก่อนแบ่งถุง · ละลายในช่องแช่เย็นข้ามคืน", life: "หลายเดือน · ละลายแล้วใช้ใน 1–2 วัน" } }, // makro.pro 31369 · 2026-11-14
  // อกไก่บด — Makro อกไก่เนื้อล้วนลอกหนังบด 1 กก. · มาโครอกไก่ไม่ติดหนังดิบ USDA (ค่ากลาง)
  { name: "อกไก่บด", emoji: "🍗", packGrams: 1000, qty: "อกไก่เนื้อล้วนลอกหนังบด 1 กก.", price: 114, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 120, protein: 23, carb: 0, fat: 2.5 },
    storage: { zone: "freezer", note: "แบ่งใส่ถุงละมื้อ แล้วกดให้เป็นแผ่นบางจะละลายเร็ว · ละลายในช่องแช่เย็นข้ามคืน", life: "หลายเดือน · ละลายแล้วใช้ใน 1 วัน" } }, // makro.pro 853367 (หน้า /p/8qrP6qO-566906483391827) · 2026-11-14 · ราคาจากผลค้นหา
  // หมูบด — สะโพกหมูบดไม่ติดมัน · USDA (pork, ground, 96% lean, raw): ~121 kcal · P21 · F4
  { name: "หมูบด", emoji: "🐷", packGrams: 1000, qty: "สะโพกหมูบด 1 กก.", price: 130, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 125, protein: 21, carb: 0, fat: 4 },
    storage: { zone: "freezer", note: "แบ่งใส่ถุงละมื้อ แล้วกดให้เป็นแผ่นบางจะละลายเร็ว · ละลายในช่องแช่เย็นข้ามคืน", life: "หลายเดือน · ละลายแล้วใช้ใน 1 วัน" } }, // makro.pro 233616 · 2026-11-14 · ประมาณ — หน้าเว็บแสดง 130/กก. ข้อมูลในหน้าขัดกัน (65) และอาจเลิกขาย
  // เนื้อวัวบด — USDA (beef, ground, 90% lean, raw): 176 kcal · P20 · F10
  { name: "เนื้อวัวบด", emoji: "🐄", packGrams: 1000, qty: "เอโร่ เนื้อวัวบดแช่แข็ง 1 กก.", price: 319, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 176, protein: 20, carb: 0, fat: 10 },
    storage: { zone: "freezer", note: "แบ่งใส่ถุงละมื้อ แล้วกดให้เป็นแผ่นบางจะละลายเร็ว · ละลายในช่องแช่เย็นข้ามคืน", life: "หลายเดือน · ละลายแล้วใช้ใน 1 วัน" } }, // makro.pro 101104 · 2026-11-14
  // ทูน่ากระป๋อง — Sealect Fitt ในน้ำแร่ 165 ก. × 4 · เนื้อทูน่า 75% ≈ 124 ก./กระป๋อง (สะเด็ดน้ำ) · USDA (tuna, canned in water, drained)
  { name: "ทูน่ากระป๋อง", emoji: "🥫", packGrams: 496, unit: { grams: 124, label: "กระป๋อง" }, qty: "Sealect Fitt ทูน่าในน้ำแร่ 165 g แพ็ก 4 กระป๋อง", price: 148, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 90, protein: 20, carb: 0, fat: 1 },
    storage: { zone: "pantry", note: "ยังไม่เปิดวางนอกตู้ในที่แห้ง · เปิดแล้วย้ายใส่กล่องปิดสนิทแช่เย็น ใช้ให้หมดใน 1–2 วัน", life: "ยังไม่เปิด: ตามฉลาก (หลายปี)" } }, // makro.pro 837080 · น้ำหนักสะเด็ดน้ำประมาณ · 2026-11-14
  // เต้าหู้แข็ง — ใช้ค่าเต้าหู้เหลืองแข็งแบบไทยที่ต่ำกว่าเต้าหู้ญี่ปุ่นของ USDA (ราว 12 g โปรตีน/100 g) กันประเมินเกิน
  { name: "เต้าหู้แข็ง", emoji: "🧈", packGrams: 150, unit: { grams: 150, label: "ก้อน" }, qty: "คุณเฮง เต้าหู้เหลืองแข็ง ก้อน 150 g", price: 27, category: "โปรตีน", recurring: false, macrosPer100g: { kcal: 123, protein: 12, carb: 3, fat: 7 },
    storage: { zone: "fridge", note: "แช่เย็นทั้งห่อ · เปิดแล้วแช่ในน้ำสะอาดใส่กล่องปิด เปลี่ยนน้ำทุกวัน", life: "ยังไม่เปิด: ตามฉลาก · เปิดแล้ว 2–3 วัน" } }, // makro.pro 236330 · 2026-11-14
  // ถั่วแระญี่ปุ่น (เมล็ดแกะเปลือก แช่แข็ง) — USDA (edamame, frozen, prepared): 121 kcal · P11.9 · C8.9 · F5.2
  { name: "ถั่วแระญี่ปุ่น", emoji: "🫘", packGrams: 500, qty: "เอโร่ เมล็ดถั่วแระญี่ปุ่นแช่แข็ง 500 g", price: 90, category: "ผัก", recurring: false, macrosPer100g: { kcal: 121, protein: 11.9, carb: 8.9, fat: 5.2 },
    storage: { zone: "freezer", note: "ตักใช้ทีละมื้อ เข้าไมโครเวฟหรือลวกได้เลยไม่ต้องละลาย · ปิดปากถุงให้แน่น", life: "หลายเดือน" } }, // makro.pro 864273 (ราคาต่อถุงประมาณ) · 2026-11-14

  // ── คาร์บ ──
  // ข้าวหอมมะลิขาว หุงสุก — USDA FDC #168878 (white rice, cooked): 130 kcal · P2.7 · C28.2 · F0.3 /100 ก.
  { name: "ข้าวหอมมะลิ", emoji: "🍚", packGrams: 12000, qty: "ข้าวหอมมะลิขาว 5 กก.", price: 200, category: "คาร์บ", recurring: true, macrosPer100g: { kcal: 130, protein: 2.7, carb: 28.2, fat: 0.3 },
    storage: { zone: "pantry", note: "เทใส่โหลหรือกล่องปิดสนิทกันมอด · ข้าวหุงสุกแบ่งใส่กล่องแช่เย็น กินภายใน 3–4 วัน", life: "ข้าวสารหลายเดือน" } },
  { name: "ข้าวโอ๊ต", emoji: "🌾", packGrams: 1000, qty: "ควิกโอ๊ต 1 กก.", price: 150, category: "คาร์บ", recurring: true, macrosPer100g: { kcal: 380, protein: 13, carb: 67, fat: 7 },
    storage: { zone: "pantry", note: "ใส่ภาชนะปิดสนิท เก็บที่แห้ง", life: "หลายเดือน" } },
  { name: "ขนมปังโฮลวีท", emoji: "🍞", packGrams: 330, unit: { grams: 30, label: "แผ่น" }, qty: "โฮลวีท 1 แถว", price: 55, category: "คาร์บ", recurring: false, macrosPer100g: { kcal: 250, protein: 12, carb: 43, fat: 3.5 },
    storage: { zone: "pantry", note: "ส่วนที่จะกินใน 2–3 วันวางนอกตู้ · ที่เหลือเก็บในช่องแช่แข็ง หยิบทีละแผ่นเข้าไมโครเวฟได้เลย (อย่าเก็บในช่องแช่เย็น ขนมปังจะแข็งเร็ว)", life: "นอกตู้ 2–3 วัน · ช่องแช่แข็งประมาณ 1 เดือน" } },
  // เส้นพาสต้า (น้ำหนักแห้ง) — USDA (pasta, dry, enriched): 371 kcal · P13 · C74.7 · F1.5
  { name: "เส้นพาสต้า", emoji: "🍝", packGrams: 1000, qty: "เอโร่ สปาเก็ตตี้ 1 กก.", price: 110, category: "คาร์บ", recurring: true, macrosPer100g: { kcal: 371, protein: 13, carb: 74.7, fat: 1.5 },
    storage: { zone: "pantry", note: "ถุงที่เปิดแล้วม้วนปากถุงให้แน่น หรือเทใส่กล่องปิดสนิท เก็บที่แห้ง", life: "หลายเดือน (ตามฉลาก)" } }, // makro.pro 148798 · 2026-11-14 · ประมาณ — หน้าเว็บแสดง 110 (หมวด) กับ 80 (หน้าสินค้า) และอาจเลิกขาย
  // มันฝรั่ง — USDA (potato, flesh and skin, raw): 77 kcal · P2 · C17.5 · F0.1
  { name: "มันฝรั่ง", emoji: "🥔", packGrams: 1000, unit: { grams: 150, label: "หัว" }, qty: "มันฝรั่งสด ~1 กก.", price: 45, category: "คาร์บ", recurring: false, macrosPer100g: { kcal: 77, protein: 2, carb: 17.5, fat: 0.1 },
    storage: { zone: "pantry", note: "วางในที่มืด เย็น และอากาศถ่ายเท ไม่แช่ตู้เย็นและไม่เก็บใกล้หอมใหญ่ · ตัดส่วนสีเขียวหรือหน่อที่งอกทิ้งก่อนใช้", life: "2–4 สัปดาห์" } }, // makro.pro ประมาณ · 2026-11-14

  // ── ผัก (ค่าโภชนาการดิบต่อ 100 ก. อ้างอิง USDA FoodData Central) ──
  // บรอกโคลี FDC #170379 · แครอท FDC #170393 · กะหล่ำปลี FDC #169975
  { name: "บรอกโคลี", emoji: "🥦", packGrams: 1000, qty: "แช่แข็งเอโร่ 1 กก. (หรือสด 2–3 หัว)", price: 90, category: "ผัก", recurring: false, macrosPer100g: { kcal: 31, protein: 2.6, carb: 6.3, fat: 0.3 },
    storage: { zone: "freezer", note: "แบบแช่แข็ง: ตักใช้ทีละมื้อ เข้าไมโครเวฟได้เลยไม่ต้องละลาย · แบบสด: เก็บในลิ้นชักผัก ใช้ภายใน 3–5 วัน", life: "แช่แข็งได้หลายเดือน" } },
  { name: "แครอท", emoji: "🥕", packGrams: 1000, unit: { grams: 60, label: "หัว" }, qty: "สด ~1 กก.", price: 35, category: "ผัก", recurring: false, macrosPer100g: { kcal: 41, protein: 0.9, carb: 9.6, fat: 0.2 },
    storage: { zone: "fridge", note: "เก็บในลิ้นชักผัก ไม่ต้องล้างก่อนเก็บ (ล้างและปอกตอนจะใช้)", life: "2–3 สัปดาห์" } },
  { name: "กะหล่ำปลี", emoji: "🥬", packGrams: 1000, qty: "หัวกลาง ~1 กก.", price: 30, category: "ผัก", recurring: false, macrosPer100g: { kcal: 25, protein: 1.3, carb: 5.8, fat: 0.1 },
    storage: { zone: "fridge", note: "ทั้งหัวใส่ลิ้นชักผัก · หั่นแล้วห่อฟิล์มหรือใส่กล่องปิด ใช้ภายใน 3–4 วัน", life: "ทั้งหัว 1–2 สัปดาห์" } },
  // ผักสดและสมุนไพรเพิ่ม (ราคา makro.pro ประมาณ · 2026-11-14) — มาโครดิบต่อ 100 ก. อ้าง USDA FoodData Central (กะเพราใช้ค่าโหระพา)
  { name: "มะนาว", emoji: "🍋", packGrams: 500, unit: { grams: 40, label: "ลูก" }, qty: "มะนาวสด ~12 ลูก", price: 40, category: "ผัก", recurring: false, macrosPer100g: { kcal: 30, protein: 0.7, carb: 7.7, fat: 0.2 }, // คาร์บไม่รวมใยอาหาร
    storage: { zone: "fridge", note: "ใส่ถุงหรือกล่องเก็บในลิ้นชักผัก (วางนอกตู้จะแห้งเร็ว) · ผ่าบีบใช้ทีละลูก", life: "2–3 สัปดาห์" } },
  { name: "ใบกะเพรา", emoji: "🌿", packGrams: 100, qty: "ใบกะเพราสด 1 ถุง ~100 g", price: 15, category: "ผัก", recurring: false, macrosPer100g: { kcal: 23, protein: 3.2, carb: 2.7, fat: 0.6 },
    storage: { zone: "fridge", note: "ห่อกระดาษทิชชูแล้วใส่กล่อง ไม่ต้องล้างก่อนเก็บ · ใบช้ำง่าย ควรใช้ให้หมดเร็ว", life: "3–5 วัน" } },
  { name: "พริกขี้หนู", emoji: "🌶️", packGrams: 100, qty: "พริกขี้หนูสด 1 ถุง ~100 g", price: 20, category: "ผัก", recurring: false, macrosPer100g: { kcal: 40, protein: 1.9, carb: 8.8, fat: 0.4 },
    storage: { zone: "fridge", note: "ใส่กล่องปิดเก็บในลิ้นชักผัก · ส่วนที่เหลือเด็ดก้านแล้วแช่แข็งได้", life: "1–2 สัปดาห์ · แช่แข็งหลายเดือน" } },
  { name: "ชุดต้มยำ", emoji: "🍃", packGrams: 150, qty: "ชุดต้มยำ ตะไคร้ ข่า ใบมะกรูด 1 ถุง", price: 25, category: "ผัก", recurring: false, macrosPer100g: { kcal: 40, protein: 1.5, carb: 9, fat: 0.5 },
    storage: { zone: "fridge", note: "ห่อกระดาษทิชชูแล้วใส่ถุง · ส่วนที่ยังไม่ใช้แช่แข็งไว้ได้เลย", life: "1–2 สัปดาห์ · แช่แข็งหลายเดือน" } },
  { name: "ต้นหอม", emoji: "🌱", packGrams: 200, qty: "ต้นหอมสด 1 ถุง ~200 g", price: 15, category: "ผัก", recurring: false, macrosPer100g: { kcal: 32, protein: 1.8, carb: 7.3, fat: 0.2 },
    storage: { zone: "fridge", note: "ห่อกระดาษทิชชูใส่ถุง เก็บในลิ้นชักผัก · ที่หั่นแล้วใส่กล่องปิด", life: "5–7 วัน" } },
  { name: "หอมใหญ่", emoji: "🧅", packGrams: 1000, unit: { grams: 150, label: "หัว" }, qty: "หอมใหญ่ ~1 กก.", price: 40, category: "ผัก", recurring: false, macrosPer100g: { kcal: 40, protein: 1.1, carb: 9.3, fat: 0.1 },
    storage: { zone: "pantry", note: "วางในที่แห้งและอากาศถ่ายเท (ไม่เก็บใกล้มันฝรั่ง) · หั่นแล้วใส่กล่องแช่เย็น", life: "3–4 สัปดาห์ · หั่นแล้ว 3–4 วัน" } },
  { name: "ขิง", emoji: "🫚", packGrams: 500, qty: "ขิงแก่สด ~500 g", price: 30, category: "ผัก", recurring: false, macrosPer100g: { kcal: 80, protein: 1.8, carb: 17.8, fat: 0.8 },
    storage: { zone: "fridge", note: "ใส่ถุงเก็บในลิ้นชักผัก หรือหั่นเป็นแว่นแล้วแช่แข็ง ขูดใช้ได้เลยไม่ต้องละลาย", life: "3–4 สัปดาห์ · แช่แข็งหลายเดือน" } },
  { name: "ผักสลัด", emoji: "🥗", packGrams: 500, qty: "ผักสลัดรวมล้างแล้ว ~500 g", price: 60, category: "ผัก", recurring: false, macrosPer100g: { kcal: 17, protein: 1.2, carb: 3.3, fat: 0.2 },
    storage: { zone: "fridge", note: "ใส่กล่องปิดที่รองด้วยกระดาษทิชชู ไม่ต้องล้างซ้ำจนกว่าจะกิน · ถ้าเปียกให้ซับน้ำให้แห้งก่อนเก็บ", life: "3–5 วัน" } },
  { name: "มะเขือเทศ", emoji: "🍅", packGrams: 1000, unit: { grams: 100, label: "ลูก" }, qty: "มะเขือเทศสด ~1 กก.", price: 40, category: "ผัก", recurring: false, macrosPer100g: { kcal: 18, protein: 0.9, carb: 3.9, fat: 0.2 },
    storage: { zone: "pantry", note: "ลูกที่ยังไม่สุกวางนอกตู้ · สุกแล้วย้ายเข้าตู้เย็น", life: "นอกตู้ 3–5 วัน · ในตู้เย็นประมาณ 1 สัปดาห์" } },
  { name: "แตงกวา", emoji: "🥒", packGrams: 1000, unit: { grams: 100, label: "ลูก" }, qty: "แตงกวาสด ~1 กก.", price: 30, category: "ผัก", recurring: false, macrosPer100g: { kcal: 15, protein: 0.7, carb: 3.6, fat: 0.1 },
    storage: { zone: "fridge", note: "ห่อกระดาษทิชชู เก็บในลิ้นชักผัก ไม่ต้องล้างก่อนเก็บ", life: "5–7 วัน" } },

  // ── ผลไม้ ──
  { name: "กล้วยหอม", emoji: "🍌", packGrams: 1000, unit: { grams: 100, label: "ลูก" }, qty: "1 หวี", price: 40, category: "ผลไม้", recurring: false, macrosPer100g: { kcal: 89, protein: 1.1, carb: 23, fat: 0.3 },
    storage: { zone: "pantry", note: "วางนอกตู้ในที่อากาศถ่ายเท (แช่ตู้เย็นแล้วเปลือกจะดำเร็ว) · ลูกที่สุกงอมให้หั่นแว่นแช่แข็งไว้ทำไอศกรีมกล้วย", life: "2–5 วัน (ถ้าเลือกลูกสีเขียวอมเหลือง จะอยู่ได้ครบสัปดาห์)" } },
  { name: "แอปเปิล", emoji: "🍎", packGrams: 900, unit: { grams: 150, label: "ลูก" }, qty: "ถุง 6 ลูก", price: 80, category: "ผลไม้", recurring: false, macrosPer100g: { kcal: 52, protein: 0.3, carb: 14, fat: 0.2 },
    storage: { zone: "fridge", note: "เก็บในลิ้นชักผักหรือผลไม้ ความเย็นช่วยให้อยู่ได้นานขึ้นมาก", life: "หลายสัปดาห์" } },

  // ── ไขมันดี ──
  { name: "อัลมอนด์", emoji: "🌰", packGrams: 500, unit: { grams: 28, label: "กำมือ" }, qty: "อัลมอนด์ดิบ 500 g", price: 200, category: "ไขมันดี", recurring: true, macrosPer100g: { kcal: 580, protein: 21, carb: 22, fat: 50 },
    storage: { zone: "pantry", note: "ใส่ภาชนะปิดสนิท เก็บที่เย็น · ถ้าอากาศร้อนหรือซื้อมาเยอะ ย้ายไปแช่ตู้เย็นกันหืนได้", life: "หลายเดือน" } },
  // วอลนัท — USDA FDC #170187: 654 kcal · P15.2 · C13.7 · F65.2 · ALA (โอเมกา-3 พืช) 9.08 ก. /100 ก.
  { name: "วอลนัท", emoji: "🌰", packGrams: 1000, qty: "เอโร่ วอลนัท 1 กก.", price: 539, category: "ไขมันดี", recurring: true, macrosPer100g: { kcal: 654, protein: 15.2, carb: 13.7, fat: 65.2 },
    storage: { zone: "pantry", note: "แบ่งครึ่ง: ส่วนที่กินเดือนนี้ใส่โหลปิดสนิท พ้นแดด · อีกครึ่งเก็บในช่องแช่แข็งกันหืน (ไขมันสูงจึงหืนง่าย)", life: "นอกตู้ประมาณ 1 เดือน · ช่องแช่แข็งหลายเดือน" } },
  { name: "เนยถั่ว", emoji: "🥜", packGrams: 500, unit: { grams: 16, label: "ช้อนโต๊ะ" }, qty: "กระปุก ~500 g", price: 120, category: "ไขมันดี", recurring: true, macrosPer100g: { kcal: 590, protein: 25, carb: 20, fat: 50 },
    storage: { zone: "pantry", note: "แบบทั่วไปวางนอกตู้ได้ · แบบธรรมชาติ (มีน้ำมันลอยแยกชั้น) เปิดแล้วแช่ตู้เย็นกันหืน", life: "หลายเดือน (ตามฉลาก)" } },

  // ── ของหวาน/เบเกอรี่ ──
  { name: "ผงโกโก้", emoji: "🍫", packGrams: 250, qty: "ผงโกโก้แท้ไม่ใส่น้ำตาล 1 กระปุก", price: 90, category: "เครื่องปรุง", recurring: true, macrosPer100g: { kcal: 230, protein: 20, carb: 58, fat: 14 },
    storage: { zone: "pantry", note: "ปิดฝาสนิท เก็บที่แห้ง พ้นแดด", life: "หลายเดือน" } },
  { name: "อบเชย", emoji: "🪵", packGrams: 60, qty: "อบเชยป่น 1 ขวดเล็ก", price: 35, category: "เครื่องปรุง", recurring: true, macrosPer100g: { kcal: 247, protein: 4, carb: 81, fat: 1 },
    storage: { zone: "pantry", note: "ปิดฝาสนิท เก็บที่แห้ง", life: "หลายเดือน" } },

  // ── ซอสและเครื่องปรุงเพิ่ม (makro.pro · 2026-11-14) — มาโครต่อ 100 ก. อ้าง USDA FoodData Central หรือค่ามาตรฐานของซอสทั่วไป ──
  { name: "ซอสเทอริยากิ", emoji: "🍶", packGrams: 1000, qty: "เอโร่ ซอสเทริยากิ 1 ลิตร", price: 95, category: "เครื่องปรุง", recurring: true, macrosPer100g: { kcal: 89, protein: 5.9, carb: 15.6, fat: 0 },
    storage: { zone: "pantry", note: "ปิดฝาสนิท เปิดแล้วแช่ตู้เย็นจะรักษารสได้ดีกว่า", life: "หลายเดือน (ตามฉลาก)" } }, // makro.pro 168468 · 2026-11-14
  { name: "มิโสะ", emoji: "🍲", packGrams: 500, qty: "มิโสะ 1 ถุง/กระปุก ~500 g", price: 85, category: "เครื่องปรุง", recurring: true, macrosPer100g: { kcal: 198, protein: 12.8, carb: 25.4, fat: 6 },
    storage: { zone: "fridge", note: "เปิดแล้วปิดสนิทแช่เย็น ตักด้วยช้อนสะอาด", life: "หลายเดือน (ตามฉลาก)" } }, // makro.pro ประมาณ · 2026-11-14
  { name: "ข้าวคั่ว", emoji: "🌾", packGrams: 250, qty: "คุณชาย ข้าวคั่ว 250 g", price: 25, category: "เครื่องปรุง", recurring: true, macrosPer100g: { kcal: 365, protein: 7, carb: 80, fat: 0.7 },
    storage: { zone: "pantry", note: "ปิดซิปให้สนิทหรือใส่ขวดปิดสนิท เก็บที่แห้ง พ้นแดด", life: "หลายเดือน" } }, // makro.pro 118293 · 2026-11-14 · ประมาณ — คิดจากแพ็ก 250 ก. x 4 ราคา 89
  { name: "ซอสหอยนางรม", emoji: "🦪", packGrams: 1000, qty: "เอโร่ ซอสหอยนางรมเข้มข้น 1 กก.", price: 35, category: "เครื่องปรุง", recurring: true, macrosPer100g: { kcal: 51, protein: 1.4, carb: 11, fat: 0.3 },
    storage: { zone: "pantry", note: "เปิดแล้วแช่ตู้เย็นจะรักษารสได้ดีกว่า", life: "หลายเดือน (ตามฉลาก)" } }, // makro.pro 894165 · 2026-11-14
  { name: "ซอสมะเขือเทศ", emoji: "🥫", packGrams: 1000, qty: "ซอสมะเขือเทศ 1 ขวด ~1 กก.", price: 50, category: "เครื่องปรุง", recurring: true, macrosPer100g: { kcal: 101, protein: 1, carb: 27.4, fat: 0.1 },
    storage: { zone: "fridge", note: "เปิดแล้วปิดฝาสนิทแช่เย็น", life: "หลายเดือน (ตามฉลาก)" } }, // makro.pro ประมาณ · 2026-11-14
];

/** ของครัวพื้นฐานที่ต้องมีติดบ้านเสมอ (ใส่ในรายการซื้อของตลอด ไม่ขึ้นกับเมนู) */
export const pantryStaples: CatalogItem[] = [
  { name: "น้ำมันรำข้าว", emoji: "🫗", packGrams: 1000, unit: { grams: 5, label: "ช้อน" }, qty: "ขวด 1 ลิตร", price: 65, category: "เครื่องปรุง", recurring: true, macrosPer100g: { kcal: 884, protein: 0, carb: 0, fat: 100 },
    storage: { zone: "pantry", note: "เก็บที่มืดและเย็น ห่างจากเตาและแสงแดด ปิดฝาสนิท", life: "หลายเดือน" } },
  { name: "เกลือ", emoji: "🧂", packGrams: 1000, qty: "1 ถุง", price: 15, category: "เครื่องปรุง", recurring: true, macrosPer100g: { kcal: 0, protein: 0, carb: 0, fat: 0 },
    storage: { zone: "pantry", note: "ใส่ภาชนะแห้งที่ปิดสนิท", life: "นานมาก" } },
  { name: "พริกไทยป่น", emoji: "🫙", packGrams: 100, qty: "1 กระปุก", price: 30, category: "เครื่องปรุง", recurring: true, macrosPer100g: { kcal: 0, protein: 0, carb: 0, fat: 0 },
    storage: { zone: "pantry", note: "ปิดฝาสนิท เก็บที่แห้ง", life: "หลายเดือน" } },
  { name: "ซีอิ๊วขาว", emoji: "🍶", packGrams: 700, qty: "1 ขวด", price: 35, category: "เครื่องปรุง", recurring: true, macrosPer100g: { kcal: 0, protein: 0, carb: 0, fat: 0 },
    storage: { zone: "pantry", note: "วางนอกตู้ได้ (แช่ตู้เย็นช่วยรักษาคุณภาพได้นิดหน่อย แต่ไม่จำเป็น)", life: "นาน" } },
  { name: "น้ำปลา", emoji: "🐟", packGrams: 700, qty: "1 ขวด", price: 35, category: "เครื่องปรุง", recurring: true, macrosPer100g: { kcal: 0, protein: 0, carb: 0, fat: 0 },
    storage: { zone: "pantry", note: "วางนอกตู้ได้", life: "นาน" } },
  { name: "กระเทียมสับ", emoji: "🧄", packGrams: 200, qty: "1 กระปุก/ถุง", price: 30, category: "เครื่องปรุง", recurring: true, macrosPer100g: { kcal: 0, protein: 0, carb: 0, fat: 0 },
    storage: { zone: "fridge", note: "เปิดแล้วปิดฝาสนิท แช่ตู้เย็น", life: "ตามฉลาก" } },
];
