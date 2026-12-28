import { Sparkles } from "reicon-react";
import type { Recipe } from "@/data/types";
import { recipeMacros } from "@/lib/nutrition";
import { portionLabel } from "@/lib/portion";
import { StepList } from "@/components/blocks";
import { Badge } from "@/components/ui/badge";

/** รายละเอียดเมนู: มาโครกับอุปกรณ์ · วัตถุดิบพร้อมหน่วยบ้าน ๆ · ประโยชน์ · วิธีทำ */
export function RecipeDetails({ recipe }: { recipe: Recipe }) {
  const macros = recipeMacros(recipe);
  const equipment = recipe.equipment.length
    ? ` · ใช้ ${recipe.equipment.join(", ")}`
    : "";

  return (
    <>
      <p className="text-xs text-muted-foreground tabular-nums">
        โปรตีน {macros.protein} g · คาร์บ {macros.carb} g · ไขมัน {macros.fat} g
        {equipment}
      </p>

      {/* วัตถุดิบ + หน่วยบ้าน ๆ */}
      <div className="flex flex-wrap gap-1.5">
        {recipe.ingredients.map((ing) => (
          <Badge
            key={ing.name}
            variant="secondary"
            className="text-xs tabular-nums"
          >
            {ing.name}
            <span className="font-semibold">
              {portionLabel(ing.name, ing.grams)}
            </span>
          </Badge>
        ))}
      </div>

      {recipe.benefit && (
        <p className="flex gap-1.5 text-xs text-muted-foreground">
          <Sparkles className="mt-0.5 size-3.5 shrink-0 text-icon" />
          <span>{recipe.benefit}</span>
        </p>
      )}
      <StepList steps={recipe.steps} />
    </>
  );
}
