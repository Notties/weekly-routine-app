import type { Day } from "./types";

// ───────────────────────────────────────────────────────────
// แผน 7 วัน — แต่ละมื้อชี้ไปยัง "เมนูเริ่มต้น" ในคลัง (recipes.ts) ด้วย recipeId
// ผู้ใช้กดสลับเมนูในแอปได้ (จำรายวันรายมื้อ) วัตถุดิบจะคำนวณตามเมนูที่ใช้จริง
// แก้เมนูเริ่มต้น/เวลาได้ที่นี่ · แก้ตัวเมนู/วิธีทำที่ recipes.ts
// ───────────────────────────────────────────────────────────

export const week: Day[] = [
  // ───────────── จันทร์ — Push (ดัน) ─────────────
  {
    key: "mon",
    label: "จันทร์",
    short: "จ",
    type: "weights",
    title: "Push (ท่าดัน) · อก ไหล่ แขนหลัง",
    workout: {
      time: { start: "19:00", end: "20:00" },
      warmup: [
        "ปั่นจักรยานหรือเดินบนลู่วิ่งเบา ๆ 5 นาที",
        "หมุนข้อไหล่ แล้วดึงยางยืดออกด้านข้าง (Band pull-apart) 15 ครั้ง",
        "ดันบาร์เปล่าหรือวิดพื้น 15 ครั้ง ให้ไหล่และศอกอุ่น",
      ],
      exercises: [
        { name: "Bench Press", muscle: "อก ไหล่หน้า แขนหลัง", sets: 4, reps: "6–8", rest: "120 วิ" },
        { name: "Overhead Press", muscle: "ไหล่", sets: 4, reps: "8–10", rest: "90 วิ" },
        { name: "Incline Dumbbell Press", muscle: "อกส่วนบน ไหล่", sets: 3, reps: "8–10", rest: "90 วิ" },
        { name: "Lateral Raise", muscle: "ไหล่ด้านข้าง", sets: 3, reps: "12–15", rest: "60 วิ" },
        { name: "Triceps Pushdown", muscle: "แขนหลัง (ไทรเซ็ป)", sets: 3, reps: "12–15", rest: "60 วิ" },
        { name: "Plank", muscle: "แกนกลางลำตัว", sets: 3, reps: "45 วิ", rest: "45 วิ" },
        { name: "Side Plank", muscle: "หน้าท้องด้านข้าง", sets: 3, reps: "30 วิ/ข้าง", rest: "30 วิ" },
      ],
      cooldown: ["ยืดอก ไหล่หน้า และแขนหลัง จุดละ 30 วิ", "หายใจเข้าลึก ๆ ออกยาว ๆ 1 นาที"],
    },
    meals: [
      { time: "07:00", slot: "breakfast", recipeId: "bf-oat" },
      { time: "12:30", slot: "lunch", recipeId: "ln-chicken" },
      { time: "17:30", slot: "preworkout", recipeId: "pw-banana" },
      { time: "20:30", slot: "postworkout", recipeId: "po-chicken" },
    ],
    sleep: { bedtime: "23:00", wake: "06:30", hours: 7.5, note: "วันนี้เล่นอกและไหล่ นอนให้เต็มที่ เพราะกล้ามเนื้อซ่อมแซมตัวเองตอนหลับลึก" },
  },

  // ───────────── อังคาร — วันพัก (คาร์ดิโอเบา optional) ─────────────
  {
    key: "tue",
    label: "อังคาร",
    short: "อ",
    type: "rest",
    title: "คาร์ดิโอเบา ๆ (ไม่บังคับ)",
    workout: {
      time: { start: "19:00", end: "19:30" },
      warmup: ["เดินเร็ว 5 นาที ให้ร่างกายอุ่น", "หมุนข้อเท้าและสะโพกเบา ๆ"],
      exercises: [
        { name: "เดินชันลู่วิ่ง (Incline) / ปั่นจักรยาน", muscle: "หัวใจและทั้งตัว (โซน 2 คือเหนื่อยแต่ยังพูดคุยได้)", sets: 1, reps: "25–30 นาที โซน 2", rest: "-" },
      ],
      cooldown: ["ค่อย ๆ เดินช้าลง 5 นาที", "ยืดน่องและต้นขาด้านหลัง จุดละ 30 วิ"],
    },
    meals: [
      { time: "07:00", slot: "breakfast", recipeId: "bf-yogurt-oat" },
      { time: "12:30", slot: "lunch", recipeId: "ln-pork" },
      { time: "16:00", slot: "snack", recipeId: "sn-yogurt" },
      { time: "20:00", slot: "dinner", recipeId: "dn-chicken" },
    ],
    sleep: { bedtime: "23:00", wake: "06:30", hours: 7.5, note: "พักฟื้นจากวันดัน เดินเล่นหรือยืดเหยียดเบา ๆ ได้ ถ้าอยากเผาไขมันเพิ่ม เดินแบบโซน 2 (เหนื่อยแต่ยังพูดคุยได้) ประมาณ 30 นาที" },
  },

  // ───────────── พุธ — Pull (ดึง) ─────────────
  {
    key: "wed",
    label: "พุธ",
    short: "พ",
    type: "weights",
    title: "Pull (ท่าดึง) · หลัง ปีก แขนหน้า",
    workout: {
      time: { start: "19:00", end: "20:00" },
      warmup: [
        "เดินบนลู่วิ่งหรือปั่นจักรยานเบา ๆ 5 นาที",
        "ห้อยบาร์แล้วกดสะบักลง (Scapular pull-up) 10 ครั้ง และดึงยางยืดออกด้านข้าง (Band pull-apart) 15 ครั้ง",
        "ฝึกพับตัวที่สะโพกมือเปล่า (Hip hinge) 15 ครั้ง ให้หลังล่างอุ่นก่อนเล่น Deadlift",
      ],
      exercises: [
        { name: "Deadlift", muscle: "หลังล่าง สะโพก ต้นขาหลัง", sets: 3, reps: "5", rest: "150 วิ" },
        { name: "Lat Pulldown / Pull-up", muscle: "ปีก หลัง", sets: 4, reps: "8–12", rest: "90 วิ" },
        { name: "Seated Cable Row", muscle: "หลังกลาง ปีก", sets: 4, reps: "10", rest: "90 วิ" },
        { name: "Face Pull", muscle: "ไหล่หลัง หลังบน", sets: 3, reps: "15", rest: "60 วิ" },
        { name: "Dumbbell Curl", muscle: "แขนหน้า (ไบเซ็ป)", sets: 3, reps: "12", rest: "60 วิ" },
        { name: "Hanging Knee Raise", muscle: "หน้าท้องล่าง", sets: 3, reps: "12", rest: "60 วิ" },
      ],
      cooldown: ["ยืดปีก หลัง และแขนหน้า จุดละ 30 วิ", "ห้อยตัวจากบาร์ 30 วิ ให้หลังได้ยืด"],
    },
    meals: [
      { time: "07:00", slot: "breakfast", recipeId: "bf-oat" },
      { time: "12:30", slot: "lunch", recipeId: "ln-chicken" },
      { time: "17:30", slot: "preworkout", recipeId: "pw-banana" },
      { time: "20:30", slot: "postworkout", recipeId: "po-chicken" },
    ],
    sleep: { bedtime: "23:00", wake: "06:30", hours: 7.5, note: "วันนี้เล่น Deadlift หนัก หลังล่างต้องการพัก งดเล่นมือถือบนเตียงจะได้หลับง่าย" },
  },

  // ───────────── พฤหัสบดี — วันพัก (คาร์ดิโอเบา optional) ─────────────
  {
    key: "thu",
    label: "พฤหัสบดี",
    short: "พฤ",
    type: "rest",
    title: "คาร์ดิโอเบา ๆ (ไม่บังคับ)",
    workout: {
      time: { start: "19:00", end: "19:30" },
      warmup: ["เดินหรือปั่นจักรยานเบา ๆ 5 นาที ให้ร่างกายอุ่น"],
      exercises: [
        { name: "เดินเร็ว / ปั่นจักรยาน / ว่ายน้ำ", muscle: "หัวใจและทั้งตัว (โซน 2 คือเหนื่อยแต่ยังพูดคุยได้)", sets: 1, reps: "25–30 นาที โซน 2", rest: "-" },
      ],
      cooldown: ["ค่อย ๆ เดินช้าลง 5 นาที", "ยืดทั้งตัวเบา ๆ"],
    },
    meals: [
      { time: "07:00", slot: "breakfast", recipeId: "bf-chicken-congee" },
      { time: "12:30", slot: "lunch", recipeId: "ln-kaprao-chicken" },
      { time: "16:00", slot: "snack", recipeId: "sn-edamame" },
      { time: "20:00", slot: "dinner", recipeId: "dn-steamed-chicken" },
    ],
    sleep: { bedtime: "23:00", wake: "06:30", hours: 7.5, note: "พรุ่งนี้เป็นวันขา นอนให้ครบ ตื่นมาขาจะพร้อมเล่นเต็มที่" },
  },

  // ───────────── ศุกร์ — Legs (ขา) ─────────────
  {
    key: "fri",
    label: "ศุกร์",
    short: "ศ",
    type: "weights",
    title: "Legs (ขา) · ต้นขา ก้น น่อง",
    workout: {
      time: { start: "19:00", end: "20:00" },
      warmup: [
        "ปั่นจักรยานหรือเดินบนลู่วิ่งเบา ๆ 5 นาที",
        "สควอตมือเปล่า (Air squat) 15 ครั้ง และนอนหงายยกสะโพก (Glute bridge) 15 ครั้ง",
        "ทำท่า Romanian Deadlift มือเปล่า 15 ครั้ง ให้สะโพกและต้นขาหลังอุ่น",
      ],
      exercises: [
        { name: "Barbell Squat", muscle: "ขา สะโพก", sets: 4, reps: "6–8", rest: "120 วิ" },
        { name: "Romanian Deadlift", muscle: "ต้นขาหลัง ก้น", sets: 3, reps: "8", rest: "120 วิ" },
        { name: "Lying Leg Curl", muscle: "ต้นขาหลัง", sets: 3, reps: "10–12", rest: "90 วิ" },
        { name: "Walking Lunge", muscle: "ขา ก้น", sets: 3, reps: "12 ก้าว/ข้าง", rest: "90 วิ" },
        { name: "Goblet Squat", muscle: "ขา แกนกลางลำตัว", sets: 3, reps: "12", rest: "90 วิ" },
        { name: "Standing Calf Raise", muscle: "น่อง", sets: 4, reps: "12–15", rest: "60 วิ" },
      ],
      cooldown: ["ยืดต้นขาด้านหน้า ต้นขาด้านหลัง และน่อง จุดละ 30 วิ", "เดินเบา ๆ ผ่อนคลาย 2 นาที"],
    },
    meals: [
      { time: "07:00", slot: "breakfast", recipeId: "bf-oat" },
      { time: "12:30", slot: "lunch", recipeId: "ln-chicken" },
      { time: "17:30", slot: "preworkout", recipeId: "pw-banana" },
      { time: "20:30", slot: "postworkout", recipeId: "po-chicken" },
    ],
    sleep: { bedtime: "23:30", wake: "07:00", hours: 7.5, note: "วันขาเป็นวันที่หนักที่สุดของสัปดาห์ ขาและก้นจะล้ามาก นอนให้เต็มที่และดื่มน้ำเยอะ ๆ" },
  },

  // ───────────── เสาร์ — วันพัก ─────────────
  {
    key: "sat",
    label: "เสาร์",
    short: "ส",
    type: "rest",
    title: "วันพัก",
    meals: [
      { time: "08:00", slot: "breakfast", recipeId: "bf-yogurt-oat" },
      { time: "12:30", slot: "lunch", recipeId: "ln-pork" },
      { time: "16:00", slot: "snack", recipeId: "sn-yogurt" },
      { time: "18:30", slot: "dinner", recipeId: "dn-chicken" },
    ],
    sleep: { bedtime: "23:30", wake: "07:30", hours: 8, note: "วันพักเต็มวัน เดินเล่นหรือยืดเหยียดเบา ๆ ได้ ให้กล้ามเนื้อฟื้นตัวพร้อมสำหรับสัปดาห์หน้า" },
  },

  // ───────────── อาทิตย์ — วันพัก ─────────────
  {
    key: "sun",
    label: "อาทิตย์",
    short: "อา",
    type: "rest",
    title: "วันพัก",
    meals: [
      { time: "08:00", slot: "breakfast", recipeId: "bf-chicken-congee" },
      { time: "12:30", slot: "lunch", recipeId: "ln-kaprao-chicken" },
      { time: "16:00", slot: "snack", recipeId: "sn-edamame" },
      { time: "18:30", slot: "dinner", recipeId: "dn-steamed-chicken" },
    ],
    sleep: { bedtime: "23:00", wake: "06:30", hours: 7.5, note: "พรุ่งนี้เริ่มสัปดาห์ใหม่ เข้านอนให้ตรงเวลา จะตื่นมาสดชื่นพร้อมเล่นวัน Push" },
  },
];
