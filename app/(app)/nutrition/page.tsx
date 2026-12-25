"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CalendarRange, Droplets, Plus, Repeat, Star, Trash2, UtensilsCrossed } from "lucide-react";
import type { MealSlot } from "@/lib/types";
import { useBody, useDay } from "@/lib/derived";
import { useDailyLog, useTable } from "@/lib/hooks";
import { SLOT_IMG, SLOT_LABEL } from "@/lib/nutrition";
import { addDays, fmt, fmtDate, today, cn } from "@/lib/util";
import { Button, Card, IconButton, PageHeader, ProgressBar } from "@/components/ui/primitives";
import { Ring } from "@/components/ui/charts";
import { AddFoodSheet } from "@/components/food-sheets";
import { useConfirm, useToast } from "@/components/ui/sheet";

const SLOTS: MealSlot[] = ["breakfast", "lunch", "dinner", "snack"];

export default function Nutrition() {
  const [date, setDate] = useState(today());
  const { targets } = useBody();
  const day = useDay(date);
  const { save: saveLog } = useDailyLog(date);
  const entries = useTable("meal_entries");
  const saved = useTable("meals");
  const toast = useToast();
  const confirm = useConfirm();
  const [add, setAdd] = useState<MealSlot | null>(null);

  const remaining = targets.calories - day.kcal;
  const bySlot = useMemo(() => Object.fromEntries(SLOTS.map((s) => [s, day.meals.filter((m) => m.slot === s)])) as Record<MealSlot, typeof day.meals>, [day.meals]);

  const repeatYesterday = async (slot: MealSlot) => {
    const prev = entries.rows.filter((e) => e.date === addDays(date, -1) && e.slot === slot);
    if (!prev.length) return toast(`Nothing logged for ${SLOT_LABEL[slot].toLowerCase()} yesterday`, "err");
    for (const p of prev) {
      const { id: _i, created_at: _c, user_id: _u, ...rest } = p;
      void _i; void _c; void _u;
      await entries.insert({ ...rest, date, logged_at: new Date().toISOString() });
    }
    toast("Repeated yesterday's meal");
  };

  const saveMeal = async (slot: MealSlot) => {
    const items = bySlot[slot];
    if (!items.length) return;
    const name = `${SLOT_LABEL[slot]}: ${items.map((i) => i.food_name.split(",")[0]).slice(0, 3).join(", ")}`;
    await saved.insert({ name, slot, items: items.map((i) => ({ food_id: i.food_id, grams: i.grams })), favourite: true });
    toast("Saved to favourites");
  };

  const editGrams = async (id: string, grams: number, per100: { kcal: number; p: number; c: number; f: number; fi: number }) => {
    if (!(grams > 0 && grams <= 3000)) return;
    const k = grams / 100;
    await entries.update(id, { grams, kcal: Math.round(per100.kcal * k), protein_g: Math.round(per100.p * k * 10) / 10, carbs_g: Math.round(per100.c * k * 10) / 10, fat_g: Math.round(per100.f * k * 10) / 10, fibre_g: Math.round(per100.fi * k * 10) / 10 });
  };

  return (
    <div className="pt-6 lg:pt-0">
      <PageHeader title="Nutrition" sub="Fuel your transformation." right={<Link href="/nutrition/plan" className="glass inline-flex h-12 items-center gap-2 rounded-full px-4 text-sm font-medium hover:bg-white/10"><CalendarRange size={18} /> Meal plan</Link>} />

      <div className="mb-5 flex items-center justify-between">
        <IconButton icon={ChevronLeft} label="Previous day" onClick={() => setDate(addDays(date, -1))} />
        <button onClick={() => setDate(today())} className="text-[15px] font-medium">{date === today() ? "Today" : fmtDate(date, { weekday: "long", day: "numeric", month: "short" })}</button>
        <IconButton icon={ChevronRight} label="Next day" onClick={() => setDate(addDays(date, 1))} disabled={date >= today()} className="disabled:opacity-30" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="space-y-5">
          <Card elevated className="flex flex-col items-center py-7">
            <Ring value={day.kcal} max={targets.calories} size={232} outer={Math.min(1, day.protein / targets.protein_g)} label="Calories consumed">
              <div>
                <p className="text-[12px] uppercase tracking-[0.14em] text-ink-3">{remaining >= 0 ? "Remaining" : "Over"}</p>
                <p className="num text-[44px] font-semibold leading-none">{fmt(Math.abs(remaining), 0)}</p>
                <p className="mt-1 text-[13px] text-ink-2">{fmt(day.kcal, 0)} / {fmt(targets.calories, 0)} kcal</p>
              </div>
            </Ring>
            <p className="mt-3 text-[12px] text-ink-3">Inner ring: calories · outer arc: protein</p>
          </Card>

          <Card className="border-blue/30 bg-gradient-to-br from-blue/15 to-card">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[13px] font-medium text-blue-hi">Protein, top priority</p>
                <p className="num mt-1 text-[40px] font-semibold leading-none">{fmt(day.protein, 0)}<span className="text-lg font-normal text-ink-2"> / {targets.protein_g} g</span></p>
              </div>
              <p className="text-right text-[13px] text-ink-2">{day.protein >= targets.protein_g ? "Target hit 💪" : `${fmt(targets.protein_g - day.protein, 0)} g to go`}</p>
            </div>
            <div className="mt-4"><ProgressBar value={day.protein} max={targets.protein_g} tone={day.protein >= targets.protein_g ? "success" : "blue"} label="Protein progress" /></div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Macro label="Carbohydrates" value={day.carbs} target={targets.carbs_g} />
            <Macro label="Fat" value={day.fat} target={targets.fat_g} />
            <Macro label="Fibre" value={day.fibre} target={targets.fibre_g} />
            <Card className="p-4">
              <p className="text-[13px] text-ink-3">Water</p>
              <p className="num mt-1 text-2xl font-semibold">{(day.water / 1000).toFixed(2)}<span className="text-sm font-normal text-ink-2"> / {(targets.water_ml / 1000).toFixed(1)} L</span></p>
              <div className="mt-2 flex gap-1.5">
                <Button size="sm" variant="secondary" icon={Droplets} onClick={() => saveLog({ water_ml: day.water + 250 })} aria-label="Add 250 ml">250</Button>
                <Button size="sm" variant="ghost" onClick={() => saveLog({ water_ml: Math.max(0, day.water - 250) })} aria-label="Remove 250 ml">−</Button>
              </div>
            </Card>
          </div>
        </div>

        <div className="space-y-4">
          {SLOTS.map((s) => {
            const items = bySlot[s];
            const kcal = items.reduce((a, i) => a + i.kcal, 0);
            const prot = items.reduce((a, i) => a + i.protein_g, 0);
            const time = items[0]?.logged_at ? new Date(items[0].logged_at).toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit" }) : null;
            return (
              <Card key={s} className="overflow-hidden p-0">
                <div className="flex gap-4 p-4">
                  <div className="relative size-[76px] shrink-0 overflow-hidden rounded-[20px]">
                    <Image src={SLOT_IMG[s]} alt="" fill sizes="76px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-[17px] font-semibold">{SLOT_LABEL[s]}</h3>
                        <p className="text-[13px] text-ink-3">{items.length ? `${items.length} item${items.length > 1 ? "s" : ""}${time ? ` · ${time}` : ""}` : "Nothing logged"}</p>
                      </div>
                      <button onClick={() => setAdd(s)} aria-label={`Add to ${SLOT_LABEL[s]}`} className="grid size-10 shrink-0 place-items-center rounded-full bg-blue text-white hover:bg-blue-hi"><Plus size={20} /></button>
                    </div>
                    <div className="mt-2 flex gap-4 text-[14px]">
                      <span><b className="num">{fmt(kcal, 0)}</b> <span className="text-ink-3">kcal</span></span>
                      <span><b className="num text-blue-hi">{fmt(prot, 0)} g</b> <span className="text-ink-3">protein</span></span>
                    </div>
                  </div>
                </div>
                {items.length > 0 && (
                  <ul className="divide-y divide-line border-t border-line">
                    {items.map((i) => (
                      <li key={i.id} className="flex items-center gap-3 px-4 py-2.5">
                        <span className="line-clamp-2 min-w-0 flex-1 text-[14px] leading-snug">{i.food_name}</span>
                        <input
                          type="number"
                          inputMode="numeric"
                          defaultValue={i.grams}
                          aria-label={`Grams of ${i.food_name}`}
                          onBlur={(e) => {
                            const g = Number(e.target.value);
                            if (g !== i.grams) editGrams(i.id, g, { kcal: (i.kcal / i.grams) * 100, p: (i.protein_g / i.grams) * 100, c: (i.carbs_g / i.grams) * 100, f: (i.fat_g / i.grams) * 100, fi: (i.fibre_g / i.grams) * 100 });
                          }}
                          className="num h-9 w-16 rounded-xl border border-line bg-bg-2 px-2 text-right text-sm"
                        />
                        <span className="text-xs text-ink-3">g</span>
                        <span className="num w-14 text-right text-[13px] text-ink-2">{i.kcal} kcal</span>
                        <button onClick={async () => (await confirm({ title: "Remove item?", body: `Remove ${i.food_name}?`, confirm: "Remove", danger: true })) && entries.remove(i.id)} aria-label={`Remove ${i.food_name}`} className="text-ink-3 hover:text-danger"><Trash2 size={15} /></button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex gap-2 border-t border-line px-4 py-2.5">
                  <Button size="sm" variant="ghost" icon={Repeat} onClick={() => repeatYesterday(s)}>Repeat yesterday</Button>
                  {items.length > 0 && <Button size="sm" variant="ghost" icon={Star} onClick={() => saveMeal(s)}>Save meal</Button>}
                </div>
              </Card>
            );
          })}
          <p className="text-center text-xs text-ink-3"><UtensilsCrossed size={12} className="mr-1 inline" />Values are estimates. Tap &ldquo;Correct values&rdquo; on any food to fix them.</p>
        </div>
      </div>

      <button onClick={() => setAdd("snack")} aria-label="Add meal" className={cn("fixed bottom-28 right-5 z-40 grid size-16 place-items-center rounded-full bg-blue text-white shadow-[0_16px_40px_-10px_rgba(57,117,255,0.9)] transition hover:bg-blue-hi active:scale-95 lg:bottom-10 lg:right-10")}>
        <Plus size={28} />
      </button>
      <AddFoodSheet open={!!add} onClose={() => setAdd(null)} date={date} slot={add ?? "snack"} />
    </div>
  );
}

function Macro({ label, value, target }: { label: string; value: number; target: number }) {
  return (
    <Card className="p-4">
      <p className="text-[13px] text-ink-3">{label}</p>
      <p className="num mt-1 text-2xl font-semibold">{fmt(value, 0)}<span className="text-sm font-normal text-ink-2"> / {target} g</span></p>
      <div className="mt-3"><ProgressBar value={value} max={target} label={label} /></div>
    </Card>
  );
}
