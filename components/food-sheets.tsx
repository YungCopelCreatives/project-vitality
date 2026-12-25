"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, Pencil, Plus, Search, Star } from "lucide-react";
import type { Food, MealSlot } from "@/lib/types";
import { useTable } from "@/lib/hooks";
import { macrosFor } from "@/lib/calc";
import { mergeFoods, searchFoods, SLOT_LABEL } from "@/lib/nutrition";
import { FOOD_CATEGORY_LABEL } from "@/lib/data/foods";
import { Badge, Button, Field, Input, Select } from "./ui/primitives";
import { Sheet, useToast } from "./ui/sheet";
import { cn, round } from "@/lib/util";

export function useFoods() {
  const custom = useTable("food_database");
  return { foods: useMemo(() => mergeFoods(custom.rows), [custom.rows]), custom };
}

export function AddFoodSheet({ open, onClose, date, slot: initialSlot }: { open: boolean; onClose: () => void; date: string; slot: MealSlot }) {
  const { foods } = useFoods();
  const entries = useTable("meal_entries");
  const saved = useTable("meals");
  const toast = useToast();
  const [q, setQ] = useState("");
  const [slot, setSlot] = useState<MealSlot>(initialSlot);
  const [picked, setPicked] = useState<Food | null>(null);
  const [mode, setMode] = useState<"servings" | "grams">("servings");
  const [amount, setAmount] = useState("1");
  const [edit, setEdit] = useState<Food | "new" | null>(null);
  const [tab, setTab] = useState<"search" | "saved">("search");

  useEffect(() => {
    if (open) {
      setQ("");
      setPicked(null);
      setSlot(initialSlot);
      setAmount("1");
      setMode("servings");
      setTab("search");
    }
  }, [open, initialSlot]);

  const list = searchFoods(foods, q).slice(0, 60);
  const grams = picked ? (mode === "servings" ? Number(amount) * picked.serving_g : Number(amount)) : 0;
  const m = picked && grams > 0 ? macrosFor(picked, grams) : null;

  const log = async () => {
    if (!picked || !m || !(grams > 0 && grams <= 3000)) return toast("Enter a valid amount.", "err");
    await entries.insert({ date, slot, food_id: picked.id, food_name: picked.name, grams: Math.round(grams), ...m, logged_at: new Date().toISOString() });
    toast(`${picked.name} added to ${SLOT_LABEL[slot].toLowerCase()}`);
    setPicked(null);
    setQ("");
  };

  const logSaved = async (id: string) => {
    const meal = saved.rows.find((s) => s.id === id);
    if (!meal) return;
    for (const it of meal.items) {
      const f = foods.find((x) => x.id === it.food_id);
      if (!f) continue;
      await entries.insert({ date, slot, food_id: f.id, food_name: f.name, grams: it.grams, ...macrosFor(f, it.grams), logged_at: new Date().toISOString() });
    }
    toast(`${meal.name} logged`);
    onClose();
  };

  return (
    <>
      <Sheet open={open && !edit} onClose={onClose} title={picked ? picked.name : "Add food"} wide footer={picked ? <Button size="lg" className="w-full" onClick={log}>Add to {SLOT_LABEL[slot].toLowerCase()}</Button> : undefined}>
        {!picked ? (
          <div className="space-y-4 pb-2">
            <div className="flex gap-2">
              <Select value={slot} onChange={(e) => setSlot(e.target.value as MealSlot)} aria-label="Meal" className="flex-1">
                {(Object.keys(SLOT_LABEL) as MealSlot[]).map((s) => <option key={s} value={s}>{SLOT_LABEL[s]}</option>)}
              </Select>
              <Button variant={tab === "search" ? "primary" : "secondary"} onClick={() => setTab("search")}>Foods</Button>
              <Button variant={tab === "saved" ? "primary" : "secondary"} icon={Star} onClick={() => setTab("saved")} aria-label="Saved meals" />
            </div>
            {tab === "search" ? (
              <>
                <div className="relative">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" />
                  <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pap, chicken, eggs…" className="pl-11" aria-label="Search foods" />
                </div>
                <ul className="max-h-[48dvh] divide-y divide-line overflow-y-auto rounded-2xl border border-line">
                  {list.map((f) => (
                    <li key={f.id}>
                      <button onClick={() => setPicked(f)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-white/[0.03]">
                        <span className="min-w-0">
                          <span className="block truncate text-[15px]">{f.name}</span>
                          <span className="block text-xs text-ink-3">{f.serving_label} · {Math.round((f.kcal_100g * f.serving_g) / 100)} kcal · {round((f.protein_100g * f.serving_g) / 100, 0)} g protein</span>
                        </span>
                        {f.custom ? <Badge tone="blue">Yours</Badge> : <Badge>est.</Badge>}
                      </button>
                    </li>
                  ))}
                  {!list.length && <li className="p-6 text-center text-sm text-ink-3">No match. Add it as a custom food.</li>}
                </ul>
                <Button variant="secondary" icon={Plus} onClick={() => setEdit("new")} className="w-full">Custom food</Button>
              </>
            ) : (
              <ul className="space-y-2">
                {saved.rows.length === 0 && <li className="rounded-2xl bg-white/[0.03] p-6 text-center text-sm text-ink-3">Save a meal from any meal card to reuse it in one tap.</li>}
                {saved.rows.map((s) => (
                  <li key={s.id}>
                    <button onClick={() => logSaved(s.id)} className="card flex w-full items-center justify-between p-4 text-left hover:bg-elevated">
                      <span><span className="block">{s.name}</span><span className="text-xs text-ink-3">{s.items.length} items</span></span>
                      <Plus size={18} className="text-blue-hi" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <div className="space-y-4 pb-2">
            <button onClick={() => setPicked(null)} className="flex items-center gap-1 text-sm text-ink-2 hover:text-ink"><ChevronLeft size={16} /> Back to search</button>
            <div className="flex gap-2">
              <Button size="sm" variant={mode === "servings" ? "primary" : "secondary"} onClick={() => { setMode("servings"); setAmount("1"); }}>Servings</Button>
              <Button size="sm" variant={mode === "grams" ? "primary" : "secondary"} onClick={() => { setMode("grams"); setAmount(String(picked.serving_g)); }}>Grams</Button>
            </div>
            <Field label={mode === "servings" ? `Servings (1 = ${picked.serving_label})` : "Amount"}>
              <Input type="number" inputMode="decimal" step={mode === "servings" ? "0.25" : "5"} value={amount} onChange={(e) => setAmount(e.target.value)} suffix={mode === "grams" ? "g" : "×"} />
            </Field>
            {m && (
              <div className="grid grid-cols-4 gap-2 text-center">
                {[["kcal", m.kcal, ""], ["Protein", m.protein_g, "g"], ["Carbs", m.carbs_g, "g"], ["Fat", m.fat_g, "g"]].map(([l, v, u]) => (
                  <div key={l as string} className={cn("rounded-2xl p-3", l === "Protein" ? "bg-blue/15" : "bg-white/[0.04]")}>
                    <p className="num text-lg font-semibold">{v as number}{u as string}</p>
                    <p className="text-[11px] text-ink-3">{l as string}</p>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-ink-3">{picked.estimated ? "Estimated values. " : ""}{Math.round(grams)} g · {FOOD_CATEGORY_LABEL[picked.category]}. <button className="text-blue-hi underline" onClick={() => setEdit(picked)}><Pencil size={11} className="mr-0.5 inline" />Correct values</button></p>
          </div>
        )}
      </Sheet>
      <FoodEditor food={edit} onClose={(f) => { setEdit(null); if (f) setPicked(f); }} />
    </>
  );
}

/** Create a custom food or correct a seed's values (saved as your own copy that replaces the seed). */
export function FoodEditor({ food, onClose }: { food: Food | "new" | null; onClose: (saved?: Food) => void }) {
  const { custom } = useFoods();
  const toast = useToast();
  const base: Omit<Food, "id"> = food && food !== "new" ? { ...food } : { name: "", category: "other", kcal_100g: 0, protein_100g: 0, carbs_100g: 0, fat_100g: 0, fibre_100g: 0, serving_g: 100, serving_label: "100 g", price_zar_per_kg: null, estimated: false };
  const [f, setF] = useState(base);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    setF(base);
    setErr(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [food]);
  const save = async () => {
    if (!f.name.trim()) return setErr("Give it a name.");
    if ([f.kcal_100g, f.protein_100g, f.carbs_100g, f.fat_100g, f.fibre_100g].some((v) => !(v >= 0 && v <= 1000))) return setErr("Nutrient values must be 0–1000 per 100 g.");
    if (f.protein_100g + f.carbs_100g + f.fat_100g > 101) return setErr("Protein, carbs and fat can't add up to more than 100 g per 100 g.");
    if (!(f.serving_g > 0)) return setErr("Serving size must be above 0 g.");
    const { id: _id, custom: _c, user_id: _u, created_at: _ca, ...clean } = f as Food;
    void _id; void _c; void _u; void _ca;
    const existing = food && food !== "new" && food.custom ? food : null;
    const savedFood = existing ? await custom.update(existing.id, { ...clean, estimated: false }) : await custom.insert({ ...clean, estimated: false });
    toast("Food saved");
    onClose({ ...savedFood, custom: true });
  };
  const num = (k: keyof Omit<Food, "id">, label: string, suffix = "g") => (
    <Field label={label}>
      <Input type="number" inputMode="decimal" step="0.1" value={String(f[k] ?? "")} onChange={(e) => setF({ ...f, [k]: e.target.value === "" ? 0 : Number(e.target.value) })} suffix={suffix} />
    </Field>
  );
  return (
    <Sheet open={!!food} onClose={() => onClose()} title={food === "new" ? "Custom food" : "Correct food values"} footer={<Button size="lg" className="w-full" onClick={save}>Save food</Button>}>
      <div className="space-y-4">
        <Field label="Name"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Category">
          <Select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as Food["category"] })}>
            {Object.entries(FOOD_CATEGORY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </Field>
        <p className="text-[13px] text-ink-3">Per 100 g as eaten:</p>
        <div className="grid grid-cols-2 gap-3">
          {num("kcal_100g", "Energy", "kcal")}
          {num("protein_100g", "Protein")}
          {num("carbs_100g", "Carbohydrate")}
          {num("fat_100g", "Fat")}
          {num("fibre_100g", "Fibre")}
          {num("price_zar_per_kg", "Price (optional)", "R/kg")}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {num("serving_g", "Serving size")}
          <Field label="Serving label"><Input value={f.serving_label} onChange={(e) => setF({ ...f, serving_label: e.target.value })} /></Field>
        </div>
        {err && <p role="alert" className="text-sm text-danger">{err}</p>}
      </div>
    </Sheet>
  );
}
