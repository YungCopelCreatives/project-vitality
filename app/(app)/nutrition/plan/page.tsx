"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, Copy, RefreshCw, ShoppingCart } from "lucide-react";
import { useBody } from "@/lib/derived";
import { useTable } from "@/lib/hooks";
import { planDay, SLOT_LABEL } from "@/lib/nutrition";
import { macrosFor } from "@/lib/calc";
import { today, cn } from "@/lib/util";
import { useFoods } from "@/components/food-sheets";
import { Button, Card, Field, Input, Notice, PageHeader, SectionHeading, Toggle } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/sheet";

const LIST_KEY = "vitality:shopping-checked";

export default function MealPlan() {
  const { targets, profile } = useBody();
  const { foods } = useFoods();
  const entries = useTable("meal_entries");
  const toast = useToast();
  const [budget, setBudget] = useState("");
  const [quick, setQuick] = useState(false);
  const [variant, setVariant] = useState(0);
  const [restrictions, setRestrictions] = useState(profile.dietary_restrictions);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      setChecked(JSON.parse(localStorage.getItem(LIST_KEY) ?? "{}"));
    } catch {}
  }, []);
  const toggle = (k: string) => {
    const next = { ...checked, [k]: !checked[k] };
    setChecked(next);
    localStorage.setItem(LIST_KEY, JSON.stringify(next));
  };

  const plan = useMemo(() => planDay({ foods, calories: targets.calories, protein: targets.protein_g, budgetPerDay: budget ? Number(budget) : null, quickOnly: quick, restrictions, variant }), [foods, targets.calories, targets.protein_g, budget, quick, restrictions, variant]);

  const shopping = useMemo(() => {
    const m = new Map<string, { name: string; grams: number; cost: number }>();
    for (const meal of plan.meals) for (const it of meal.items) {
      const cur = m.get(it.food.id) ?? { name: it.food.name, grams: 0, cost: 0 };
      cur.grams += it.grams * 7;
      cur.cost += ((it.food.price_zar_per_kg ?? 0) * it.grams * 7) / 1000;
      m.set(it.food.id, cur);
    }
    return [...m.entries()].sort((a, b) => a[1].name.localeCompare(b[1].name));
  }, [plan]);

  const logMeal = async (k: number) => {
    const meal = plan.meals[k];
    for (const it of meal.items) await entries.insert({ date: today(), slot: meal.slot, food_id: it.food.id, food_name: it.food.name, grams: it.grams, ...macrosFor(it.food, it.grams), logged_at: new Date().toISOString() });
    toast(`${meal.name} logged for today`);
  };

  const copyList = async () => {
    const text = "Project Vitality: weekly shopping list (estimated, as eaten)\n" + shopping.map(([, v]) => `• ${v.name}: ${v.grams >= 1000 ? (v.grams / 1000).toFixed(1) + " kg" : Math.round(v.grams) + " g"}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast("Shopping list copied");
    } catch {
      toast("Couldn't copy. Select the list manually.", "err");
    }
  };

  const weekCost = shopping.reduce((s, [, v]) => s + v.cost, 0);

  return (
    <div className="pt-6 lg:pt-0">
      <Link href="/nutrition" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink"><ArrowLeft size={16} /> Nutrition</Link>
      <PageHeader title="Meal plan" sub="Affordable South African meals, built from your targets." right={<Button variant="secondary" icon={RefreshCw} onClick={() => setVariant((v) => v + 1)}>Shuffle</Button>} />

      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="h-fit space-y-4">
          <Field label="Daily budget (optional)" hint="Picks cheaper meals first. Prices are rough estimates you can edit per food.">
            <Input type="number" inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value)} suffix="R/day" />
          </Field>
          <Field label="Avoid (from your profile)">
            <Input value={restrictions} onChange={(e) => setRestrictions(e.target.value)} placeholder="e.g. pork, dairy, fish" />
          </Field>
          <Toggle checked={quick} onChange={setQuick} label="Quick meals only" desc="15 minutes or less" />
          <div className="rounded-2xl bg-white/[0.03] p-4 text-[13px]">
            <p className="text-ink-3">Plan total</p>
            <p className="num mt-1 text-xl font-semibold">{Math.round(plan.totals.kcal)} kcal · {Math.round(plan.totals.protein)} g protein</p>
            <p className="text-ink-2">Target {targets.calories} kcal · {targets.protein_g} g · about R{Math.round(plan.totals.cost)}/day</p>
          </div>
        </Card>

        <div className="space-y-4">
          {plan.notes.map((n) => <Notice key={n}>{n}</Notice>)}
          {plan.meals.map((m, k) => (
            <Card key={m.slot}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] font-medium text-blue-hi">{SLOT_LABEL[m.slot]}</p>
                  <h3 className="text-lg font-semibold">{m.name}</h3>
                  <p className="num text-[13px] text-ink-3">{m.kcal} kcal · {m.protein} g protein · {m.carbs} g carbs · {m.fat} g fat · ~R{m.cost}</p>
                </div>
                <Button size="sm" variant="secondary" icon={Check} onClick={() => logMeal(k)}>Log</Button>
              </div>
              <ul className="mt-3 space-y-1 text-[14px] text-ink-2">
                {m.items.map((it) => <li key={it.food.id} className="flex justify-between"><span>{it.food.name}</span><span className="num text-ink-3">{it.grams} g</span></li>)}
              </ul>
            </Card>
          ))}

          <SectionHeading title="Shopping list (7 days)" sub={`About R${Math.round(weekCost)} for the week, estimated`} />
          <Card>
            <ul className="space-y-1">
              {shopping.map(([id, v]) => (
                <li key={id}>
                  <button onClick={() => toggle(id)} className="flex w-full items-center gap-3 py-2 text-left">
                    <span className={cn("grid size-6 place-items-center rounded-full border", checked[id] ? "border-transparent bg-success text-black" : "border-white/20")}>{checked[id] && <Check size={13} strokeWidth={3} />}</span>
                    <span className={cn("flex-1 text-[14px]", checked[id] && "text-ink-3 line-through")}>{v.name}</span>
                    <span className="num text-[13px] text-ink-3">{v.grams >= 1000 ? `${(v.grams / 1000).toFixed(1)} kg` : `${Math.round(v.grams)} g`}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex gap-2">
              <Button size="sm" icon={Copy} onClick={copyList}>Copy list</Button>
              <Button size="sm" variant="ghost" icon={ShoppingCart} onClick={() => { setChecked({}); localStorage.removeItem(LIST_KEY); }}>Clear ticks</Button>
            </div>
            <p className="mt-3 text-xs text-ink-3">Quantities are as eaten (cooked weight). Dry pap, rice, samp and beans roughly double to triple in weight when cooked.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
