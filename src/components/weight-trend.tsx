import type { ISODate } from "@/data/types";
import { cn } from "@/lib/utils";

/** sparkline น้ำหนัก (SVG, ไม่ใช้ไลบรารีนอก) */
export function WeightTrend({
  series,
}: {
  series: { date: ISODate; kg: number }[];
}) {
  if (series.length < 2) {
    return (
      <p className="text-xs text-muted-foreground">
        จดน้ำหนัก 2 วันขึ้นไป แล้วจะเห็นกราฟ
      </p>
    );
  }
  const w = 300;
  const h = 80;
  const pad = 6;
  const kgs = series.map((s) => s.kg);
  const min = Math.min(...kgs);
  const max = Math.max(...kgs);
  const range = max - min || 1;
  const n = series.length;
  const x = (i: number) => pad + (i / (n - 1)) * (w - 2 * pad);
  const y = (kg: number) => pad + (1 - (kg - min) / range) * (h - 2 * pad);
  const points = series.map((s, i) => `${x(i)},${y(s.kg)}`).join(" ");
  const first = series[0];
  const last = series[n - 1];
  const delta = Math.round((last.kg - first.kg) * 10) / 10;

  return (
    <div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-20 w-full text-chart-1"
        preserveAspectRatio="none"
        role="img"
        aria-label={`กราฟน้ำหนักจาก ${first.kg} เป็น ${last.kg} กิโลกรัม`}
      >
        <polyline
          points={points}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>{first.kg} กก.</span>
        <span
          className={cn(
            "font-medium",
            delta < 0 && "text-tag-green-foreground",
            delta > 0 && "text-tag-orange-foreground"
          )}
        >
          {delta > 0 ? "+" : ""}
          {delta} กก.
        </span>
        <span>{last.kg} กก.</span>
      </div>
    </div>
  );
}
