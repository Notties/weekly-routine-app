import { beforeEach, describe, expect, it } from "bun:test";
import { week } from "@/data";
import { menuSets } from "@/data/menu-sets";
import type { DayKey } from "@/data/types";
import { recipesForSlot } from "./meals";
import { setSwaps } from "./menu-sets";
import { parsePersisted, useAppStore } from "./store";

describe("parsePersisted", () => {
  it("ว่างหรืออ่านไม่ได้คืน null", () => {
    expect(parsePersisted(null)).toBeNull();
    expect(parsePersisted("{bad")).toBeNull();
  });
  it("ข้อมูลเก่าไม่มี activeSetId → starter และ swaps เดิมครบ", () => {
    const p = parsePersisted(JSON.stringify({ swaps: { "mon:1": "ln-pork" } }));
    expect(p).toMatchObject({ activeSetId: "starter", swaps: { "mon:1": "ln-pork" } });
  });
  it("id ชุดที่ไม่มีแล้ว → starter", () => {
    expect(parsePersisted(JSON.stringify({ activeSetId: "gone" }))?.activeSetId).toBe("starter");
  });
});

describe("applySet / restorePlan", () => {
  beforeEach(() => useAppStore.setState({ swaps: {}, activeSetId: "starter" }));
  it("ใช้ชุดแล้วได้ snapshot เดิม และย้อนกลับได้ตรงเดิม", () => {
    useAppStore.setState({ swaps: { "mon:1": "ln-pork" } });
    const prev = useAppStore.getState().applySet("starter");
    expect(prev).toEqual({ swaps: { "mon:1": "ln-pork" }, activeSetId: "starter", addons: {} });
    expect(useAppStore.getState().swaps).toEqual({});
    useAppStore.getState().restorePlan(prev);
    expect(useAppStore.getState().swaps).toEqual({ "mon:1": "ln-pork" });
  });
  it("ใช้สองครั้งติด ย้อนกลับครั้งล่าสุดได้สถานะก่อนหน้า", () => {
    useAppStore.setState({ swaps: { "mon:1": "ln-pork" } });
    useAppStore.getState().applySet("starter");
    useAppStore.setState({ swaps: { "tue:1": "ln-chicken" } });
    const prev2 = useAppStore.getState().applySet("starter");
    useAppStore.getState().restorePlan(prev2);
    expect(useAppStore.getState().swaps).toEqual({ "tue:1": "ln-chicken" });
  });
  it("id ที่ไม่มีจริงไม่เปลี่ยนอะไร", () => {
    useAppStore.setState({ swaps: { "mon:1": "ln-pork" } });
    useAppStore.getState().applySet("ไม่มีชุดนี้");
    expect(useAppStore.getState()).toMatchObject({ swaps: { "mon:1": "ln-pork" }, activeSetId: "starter" });
  });
  it("applySet บันทึก activeSetId ลง localStorage", () => {
    const store = new Map<string, string>();
    const g = globalThis as { localStorage?: unknown };
    const original = g.localStorage;
    g.localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    };
    try {
      useAppStore.getState().applySet("dory");
      const saved = JSON.parse(store.get("weekly-routine-v1")!);
      expect(saved.activeSetId).toBe("dory");
    } finally {
      if (original === undefined) delete g.localStorage;
      else g.localStorage = original;
    }
  });
  it("ใช้ชุด dory จริงแล้ว swaps ตรงกับชุด และย้อนกลับเป็น starter ได้", () => {
    const dory = menuSets.find((s) => s.id === "dory")!;
    const prev = useAppStore.getState().applySet("dory");
    expect(useAppStore.getState().activeSetId).toBe("dory");
    expect(useAppStore.getState().swaps).toEqual(setSwaps(dory, week));
    useAppStore.getState().restorePlan(prev);
    expect(useAppStore.getState()).toMatchObject({ swaps: {}, activeSetId: "starter" });
  });
});

describe("chooseMeal / restoreMeal", () => {
  beforeEach(() => useAppStore.setState({ swaps: {}, activeSetId: "starter" }));
  const def = (d: DayKey, i: number) => week.find((x) => x.key === d)!.meals[i].recipeId;
  it("เลือกเมนูที่ไม่ใช่ค่าเริ่มต้น → เก็บคีย์ และคืน null", () => {
    const other = recipesForSlot("lunch").find((r) => r.id !== def("wed", 1))!.id;
    expect(useAppStore.getState().chooseMeal("wed", 1, other)).toBeNull();
    expect(useAppStore.getState().swaps).toEqual({ "wed:1": other });
  });
  it("เลือกค่าเริ่มต้น → ลบคีย์", () => {
    useAppStore.setState({ swaps: { "wed:1": "ln-omelet" } });
    expect(useAppStore.getState().chooseMeal("wed", 1, def("wed", 1))).toBe("ln-omelet");
    expect(useAppStore.getState().swaps).toEqual({});
  });
  it("restoreMeal คืนสถานะคีย์เดิมตรงเป๊ะ", () => {
    const prev = useAppStore.getState().chooseMeal("wed", 1, "ln-omelet"); // เดิมไม่มีคีย์
    useAppStore.getState().restoreMeal("wed", 1, prev);
    expect(useAppStore.getState().swaps).toEqual({});
    useAppStore.setState({ swaps: { "wed:1": "ln-pork" } });
    const prev2 = useAppStore.getState().chooseMeal("wed", 1, "ln-omelet");
    useAppStore.getState().restoreMeal("wed", 1, prev2);
    expect(useAppStore.getState().swaps).toEqual({ "wed:1": "ln-pork" });
  });
  it("สลับรายมื้อไม่เปลี่ยน activeSetId", () => {
    useAppStore.setState({ activeSetId: "dory" });
    useAppStore.getState().chooseMeal("wed", 1, "ln-omelet");
    expect(useAppStore.getState().activeSetId).toBe("dory");
  });
});

describe("addAddon / removeAddon", () => {
  beforeEach(() => useAppStore.setState({ swaps: {}, activeSetId: "starter", addons: {} }));
  it("เติมซ้ำได้ เอาออกทีละที่ และลบคีย์วันเมื่อว่าง", () => {
    const s = useAppStore.getState();
    s.addAddon("mon", "ad-egg2");
    s.addAddon("mon", "ad-egg2");
    expect(useAppStore.getState().addons).toEqual({ mon: ["ad-egg2", "ad-egg2"] });
    useAppStore.getState().removeAddon("mon", "ad-egg2");
    expect(useAppStore.getState().addons).toEqual({ mon: ["ad-egg2"] });
    useAppStore.getState().removeAddon("mon", "ad-egg2");
    expect(useAppStore.getState().addons).toEqual({});
  });
  it("ใช้ชุดเมนูแล้วล้างของเติม และย้อนกลับได้ของเติมคืน", () => {
    useAppStore.getState().addAddon("tue", "ad-yogurt");
    const prev = useAppStore.getState().applySet("dory");
    expect(useAppStore.getState().addons).toEqual({});
    useAppStore.getState().restorePlan(prev);
    expect(useAppStore.getState().addons).toEqual({ tue: ["ad-yogurt"] });
  });
  it("parsePersisted อ่านของเติมเก่าที่ไม่มีคีย์เป็นค่าว่าง", () => {
    expect(parsePersisted(JSON.stringify({}))?.addons).toEqual({});
  });
});

describe("ตั้งค่าครั้งแรก", () => {
  const reset = () => useAppStore.setState({ setupDone: false, profileOverride: {}, log: {} });
  beforeEach(reset);
  it("บันทึกค่าลงโปรไฟล์ และน้ำหนักลง log ของวันนั้น", () => {
    useAppStore.getState().completeSetup("2026-01-05", {
      sex: "หญิง", age: 28, heightCm: 160, weightKg: 55, bodyFatPct: 0,
    });
    const s = useAppStore.getState();
    expect(s.setupDone).toBe(true);
    expect(s.profileOverride).toEqual({ sex: "หญิง", age: 28, heightCm: 160, bodyFatPct: 0 });
    expect(s.log).toEqual({ "2026-01-05": { weightKg: 55 } });
  });
  it("ข้าม → ไม่แตะโปรไฟล์และ log", () => {
    useAppStore.getState().completeSetup("2026-01-05", null);
    expect(useAppStore.getState()).toMatchObject({ setupDone: true, profileOverride: {}, log: {} });
  });
  it("ข้อมูลเก่าที่ไม่มี setupDone → ให้กรอกหนึ่งครั้ง", () => {
    expect(parsePersisted(JSON.stringify({}))?.setupDone).toBe(false);
  });
  it("อ่านข้อมูลจากคีย์เก่าเมื่อยังไม่มีคีย์ใหม่", () => {
    const g = globalThis as { localStorage?: unknown };
    const original = g.localStorage;
    const old = JSON.stringify({ log: { "2026-01-01": { weightKg: 60 } } });
    g.localStorage = { getItem: (k: string) => (k === "knot-state-v1" ? old : null) };
    try {
      useAppStore.getState().hydrate();
      expect(useAppStore.getState().log).toEqual({ "2026-01-01": { weightKg: 60 } });
    } finally {
      if (original === undefined) delete g.localStorage;
      else g.localStorage = original;
      reset();
    }
  });
});
