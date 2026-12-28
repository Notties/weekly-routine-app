import type { Sex } from "@/data/types";
import { Button } from "@/components/ui/button";

const OPTIONS: Sex[] = ["ชาย", "หญิง"];

/** เลือกเพศ (ใช้ในสูตรเผาผลาญเมื่อไม่รู้ % ไขมัน) */
export function SexPicker({
  value,
  onChange,
  labelledBy,
}: {
  value: Sex | null;
  onChange: (v: Sex) => void;
  labelledBy: string;
}) {
  return (
    <div role="group" aria-labelledby={labelledBy} className="grid grid-cols-2 gap-2">
      {OPTIONS.map((o) => (
        <Button
          key={o}
          type="button"
          variant={value === o ? "default" : "outline"}
          aria-pressed={value === o}
          onClick={() => onChange(o)}
        >
          {o}
        </Button>
      ))}
    </div>
  );
}
