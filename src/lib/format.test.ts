import { it, expect } from "bun:test";
import { formatGrams } from "./format";

it("formatGrams", () => {
  expect(formatGrams(950)).toBe("950 g");
  expect(formatGrams(1600)).toBe("1.6 กก.");
  expect(formatGrams(2000)).toBe("2 กก.");
});
