import { create } from "zustand";
import { week } from "@/data";
import type { DayLog, DayKey, ISODate, Profile, ProfileOverride } from "@/data/types";
import { sanitizeAddons, type DayAddons } from "./addons";
import { swapKey } from "./meals";
import { getMenuSet, resolveSetId, setSwaps } from "./menu-sets";

// ───────────────────────────────────────────────────────────
// สโตร์กลางของแอป — เก็บทุกอย่างใน localStorage ของเครื่อง
// ไม่มีบัญชี ไม่มีเซิร์ฟเวอร์ ไม่มีฐานข้อมูล เปิดแอปแล้วใช้ได้เลย
// (ข้อมูลอยู่ในเบราว์เซอร์เครื่องนี้เท่านั้น — ล้าง site data = เริ่มใหม่)
// ───────────────────────────────────────────────────────────

const LS_KEY = "weekly-routine-v1";
/** คีย์ของเวอร์ชันก่อนเปลี่ยนชื่อแอป — อ่านอย่างเดียว ข้อมูลเดิมจะไม่หาย */
const LEGACY_LS_KEY = "knot-state-v1";

/** ส่วนของ state ที่ persist ลง localStorage */
export type PersistedState = {
  swaps: Record<string, string>;
  checked: Record<string, boolean>;
  log: Record<ISODate, DayLog>;
  profileOverride: ProfileOverride;
  /** ชุดเมนูที่ใช้อยู่ — ข้อมูลเก่าที่ไม่มีค่านี้ = ชุดเริ่มต้น */
  activeSetId: string;
  /** ของเติมรายวันที่ใส่เพิ่มจากหน้าจัดเมนูเอง */
  addons: DayAddons;
  /** กรอกหน้าตั้งค่าครั้งแรกแล้ว (หรือกดข้าม) */
  setupDone: boolean;
};

/** ค่าที่กรอกในหน้าตั้งค่าครั้งแรก (bodyFatPct 0 = ไม่รู้) */
export type SetupValues = Required<
  Pick<Profile, "sex" | "age" | "heightCm" | "weightKg" | "bodyFatPct">
>;

/** สถานะแผนเมนูก่อนเปลี่ยนชุด — ใช้ย้อนกลับ */
export type PlanSnapshot = {
  swaps: Record<string, string>;
  activeSetId: string;
  addons: DayAddons;
};

type AppState = PersistedState & {
  hasHydrated: boolean;
  selectedDay: DayKey | null;
  restEndsAt: number | null;
  restTotal: number | null;

  hydrate: () => void;
  setSelectedDay: (k: DayKey) => void;
  setSwap: (key: string, recipeId: string) => void;
  clearSwap: (key: string) => void;
  /** เลือกเมนูให้ช่อง: ตรงค่าเริ่มต้นใน week.ts → ลบคีย์, ไม่ตรง → เก็บคีย์ · คืนค่าคีย์ก่อนเปลี่ยน (null = ไม่มีคีย์) */
  chooseMeal: (day: DayKey, index: number, recipeId: string) => string | null;
  /** คืนช่องให้เหมือนก่อนเปลี่ยน: previous null → ลบคีย์, ไม่งั้นใส่ id เดิม */
  restoreMeal: (day: DayKey, index: number, previous: string | null) => void;
  /** แทนที่การเลือกเมนูทั้งหมดทีเดียว (ใช้ตอนจัดวันใหม่) — คืนค่าเดิมไว้ย้อนกลับ */
  replaceSwaps: (next: Record<string, string>) => Record<string, string>;
  /** เติมของเติม 1 ที่ให้วันนั้น */
  addAddon: (day: DayKey, id: string) => void;
  /** เอาของเติมออก 1 ที่ (ตัวแรกที่ตรง id) */
  removeAddon: (day: DayKey, id: string) => void;
  toggleChecked: (key: string) => void;
  clearChecked: () => void;
  logWeight: (date: ISODate, kg: number) => void;
  toggleMeal: (date: ISODate, index: number) => void;
  setWorkoutDone: (date: ISODate, done: boolean) => void;
  addWater: (date: ISODate, deltaMl: number) => void;
  addExtra: (date: ISODate, kcal: number, protein: number) => void;
  clearExtra: (date: ISODate) => void;
  logSet: (date: ISODate, exercise: string, index: number, kg: number, reps: number) => void;
  clearLift: (date: ISODate, exercise: string) => void;
  startRest: (seconds: number) => void;
  addRest: (seconds: number) => void;
  stopRest: () => void;
  applySet: (id: string) => PlanSnapshot;
  restorePlan: (snapshot: PlanSnapshot) => void;
  /** จบหน้าตั้งค่าครั้งแรก: บันทึกค่าที่กรอก · null = ข้าม ใช้โปรไฟล์ตัวอย่างไปก่อน */
  completeSetup: (date: ISODate, values: SetupValues | null) => void;
  setProfileField: <K extends keyof ProfileOverride>(field: K, value: ProfileOverride[K]) => void;
};

/** อัปเดต log ของวันเดียวแบบ immutable */
function patchDay(
  log: Record<ISODate, DayLog>,
  date: ISODate,
  fn: (d: DayLog) => DayLog
): Record<ISODate, DayLog> {
  return { ...log, [date]: fn(log[date] ?? {}) };
}

export function parsePersisted(raw: string | null): PersistedState | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partial<PersistedState> | null;
    if (!p || typeof p !== "object") return null;
    return {
      swaps: p.swaps ?? {},
      checked: p.checked ?? {},
      log: p.log ?? {},
      profileOverride: p.profileOverride ?? {},
      activeSetId: resolveSetId(p.activeSetId),
      addons: sanitizeAddons(p.addons),
      setupDone: p.setupDone === true,
    };
  } catch {
    return null; // ข้อมูลเพี้ยน/อ่านไม่ได้ → เริ่มเปล่า ไม่พังแอป
  }
}

function loadPersisted(): PersistedState | null {
  try {
    return parsePersisted(
      localStorage.getItem(LS_KEY) ?? localStorage.getItem(LEGACY_LS_KEY)
    );
  } catch {
    return null; // ไม่มี localStorage → เริ่มเปล่า
  }
}

export const useAppStore = create<AppState>()((set, get) => {
  /** apply การเปลี่ยน state แล้วบันทึกลง localStorage ทันที */
  function commit(apply: () => void) {
    apply();
    try {
      const { swaps, checked, log, profileOverride, activeSetId, addons, setupDone } = get();
      localStorage.setItem(
        LS_KEY,
        JSON.stringify({ swaps, checked, log, profileOverride, activeSetId, addons, setupDone })
      );
    } catch {
      // storage เต็ม/ถูกบล็อก — แอปยังใช้ต่อได้ แค่ไม่บันทึกข้ามรอบ
    }
  }

  return {
    hasHydrated: false,
    selectedDay: null,
    swaps: {},
    checked: {},
    log: {},
    profileOverride: {},
    activeSetId: "starter",
    addons: {},
    setupDone: false,
    restEndsAt: null,
    restTotal: null,

    // โหลด state จาก localStorage (เรียกครั้งเดียวตอนเปิดแอป — client เท่านั้น)
    hydrate: () => {
      const saved = loadPersisted();
      set({ ...(saved ?? {}), hasHydrated: true });
    },

    setSelectedDay: (k) => set({ selectedDay: k }),

    setSwap: (key, recipeId) =>
      commit(() => set((s) => ({ swaps: { ...s.swaps, [key]: recipeId } }))),

    clearSwap: (key) =>
      commit(() =>
        set((s) => {
          const next = { ...s.swaps };
          delete next[key];
          return { swaps: next };
        })
      ),

    chooseMeal: (day, index, recipeId) => {
      const key = swapKey(day, index);
      const previous = get().swaps[key] ?? null;
      const fallback = week.find((d) => d.key === day)?.meals[index]?.recipeId;
      commit(() =>
        set((s) => {
          const next = { ...s.swaps };
          if (recipeId === fallback) delete next[key];
          else next[key] = recipeId;
          return { swaps: next };
        })
      );
      return previous;
    },

    restoreMeal: (day, index, previous) => {
      const key = swapKey(day, index);
      commit(() =>
        set((s) => {
          const next = { ...s.swaps };
          if (previous === null) delete next[key];
          else next[key] = previous;
          return { swaps: next };
        })
      );
    },

    replaceSwaps: (next) => {
      const previous = get().swaps;
      commit(() => set({ swaps: next }));
      return previous;
    },

    addAddon: (day, id) =>
      commit(() =>
        set((s) => ({ addons: { ...s.addons, [day]: [...(s.addons[day] ?? []), id] } }))
      ),

    removeAddon: (day, id) =>
      commit(() =>
        set((s) => {
          const list = [...(s.addons[day] ?? [])];
          const at = list.indexOf(id);
          if (at === -1) return {};
          list.splice(at, 1);
          const next = { ...s.addons };
          if (list.length === 0) delete next[day];
          else next[day] = list;
          return { addons: next };
        })
      ),

    toggleChecked: (key) =>
      commit(() =>
        set((s) => {
          const next = { ...s.checked };
          if (next[key]) delete next[key];
          else next[key] = true;
          return { checked: next };
        })
      ),

    clearChecked: () => commit(() => set({ checked: {} })),

    logWeight: (date, kg) =>
      commit(() =>
        set((s) => ({ log: patchDay(s.log, date, (d) => ({ ...d, weightKg: kg })) }))
      ),

    toggleMeal: (date, index) =>
      commit(() =>
        set((s) => ({
          log: patchDay(s.log, date, (d) => {
            const meals = { ...(d.meals ?? {}) };
            if (meals[index]) delete meals[index];
            else meals[index] = true;
            return { ...d, meals };
          }),
        }))
      ),

    setWorkoutDone: (date, done) =>
      commit(() =>
        set((s) => ({ log: patchDay(s.log, date, (d) => ({ ...d, workoutDone: done })) }))
      ),

    addWater: (date, deltaMl) =>
      commit(() =>
        set((s) => {
          const next = Math.max(0, (s.log[date]?.waterMl ?? 0) + deltaMl);
          return { log: patchDay(s.log, date, (d) => ({ ...d, waterMl: next })) };
        })
      ),

    addExtra: (date, kcal, protein) =>
      commit(() =>
        set((s) => {
          const cur = s.log[date]?.extra ?? { kcal: 0, protein: 0 };
          const extra = {
            kcal: Math.max(0, cur.kcal + kcal),
            protein: Math.max(0, cur.protein + protein),
          };
          return { log: patchDay(s.log, date, (d) => ({ ...d, extra })) };
        })
      ),

    clearExtra: (date) =>
      commit(() =>
        set((s) => ({
          log: patchDay(s.log, date, (d) => {
            const next = { ...d };
            delete next.extra;
            return next;
          }),
        }))
      ),

    logSet: (date, exercise, index, kg, reps) =>
      commit(() =>
        set((s) => {
          const arr = [...(s.log[date]?.lifts?.[exercise] ?? [])];
          while (arr.length <= index) arr.push({ kg: 0, reps: 0 });
          arr[index] = { kg, reps };
          return {
            log: patchDay(s.log, date, (d) => ({
              ...d,
              lifts: { ...(d.lifts ?? {}), [exercise]: arr },
            })),
          };
        })
      ),

    clearLift: (date, exercise) =>
      commit(() =>
        set((s) => {
          const cur = s.log[date];
          if (!cur?.lifts?.[exercise]) return {};
          const lifts = { ...cur.lifts };
          delete lifts[exercise];
          return { log: patchDay(s.log, date, (d) => ({ ...d, lifts })) };
        })
      ),

    startRest: (seconds) =>
      set({ restEndsAt: Date.now() + seconds * 1000, restTotal: seconds }),
    addRest: (seconds) =>
      set((s) =>
        s.restEndsAt
          ? { restEndsAt: s.restEndsAt + seconds * 1000, restTotal: (s.restTotal ?? 0) + seconds }
          : {}
      ),
    stopRest: () => set({ restEndsAt: null, restTotal: null }),

    // ใช้ชุดเมนูทั้งชุด (ล้างของเติมด้วย เพราะชุดคุมแคลอรี่กับโปรตีนมาครบแล้ว)
    // — คืนสถานะก่อนเปลี่ยนให้เรียก restorePlan ย้อนกลับได้
    applySet: (id) => {
      const { swaps, activeSetId, addons } = get();
      const prev = { swaps, activeSetId, addons };
      const target = getMenuSet(id);
      if (!target) return prev;
      commit(() =>
        set({ swaps: setSwaps(target, week), activeSetId: target.id, addons: {} })
      );
      return prev;
    },

    restorePlan: (snapshot) =>
      commit(() =>
        set({
          swaps: snapshot.swaps,
          activeSetId: snapshot.activeSetId,
          addons: snapshot.addons ?? {},
        })
      ),

    completeSetup: (date, values) =>
      commit(() =>
        set((s) => {
          if (!values) return { setupDone: true };
          const { weightKg, ...rest } = values;
          return {
            setupDone: true,
            profileOverride: { ...s.profileOverride, ...rest },
            log: patchDay(s.log, date, (d) => ({ ...d, weightKg })),
          };
        })
      ),

    setProfileField: (field, value) =>
      commit(() =>
        set((s) => ({ profileOverride: { ...s.profileOverride, [field]: value } }))
      ),
  };
});
