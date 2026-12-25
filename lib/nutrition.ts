import type { Food, MealSlot } from "./types";
import { SEED_FOODS } from "./data/foods";
import { macrosFor } from "./calc";

/** Seed foods plus the user's custom foods. A custom food with the same name as a seed replaces it (a correction). */
export function mergeFoods(custom: Food[]): Food[] {
  const names = new Set(custom.map((f) => f.name.trim().toLowerCase()));
  return [...custom.map((f) => ({ ...f, custom: true })), ...SEED_FOODS.filter((f) => !names.has(f.name.toLowerCase()))].sort((a, b) => a.name.localeCompare(b.name));
}

export function searchFoods(foods: Food[], q: string): Food[] {
  const t = q.trim().toLowerCase();
  if (!t) return foods;
  const words = t.split(/\s+/);
  return foods
    .filter((f) => words.every((w) => f.name.toLowerCase().includes(w)))
    .sort((a, b) => Number(b.name.toLowerCase().startsWith(t)) - Number(a.name.toLowerCase().startsWith(t)));
}

export const SLOT_LABEL: Record<MealSlot, string> = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snacks" };
export const SLOT_IMG: Record<MealSlot, string> = { breakfast: "/img/meal-breakfast.webp", lunch: "/img/meal-lunch.webp", dinner: "/img/meal-dinner.webp", snack: "/img/meal-snack.webp" };

// ---------- Meal planner ----------
type Item = { food: string; g: number };
type Template = { name: string; slot: MealSlot; items: Item[]; quick: boolean; tags: string[] };

const T: Template[] = [
  // Breakfast
  { name: "Oats with eggs and banana", slot: "breakfast", quick: true, tags: ["egg"], items: [{ food: "oats-dry", g: 60 }, { food: "milk", g: 200 }, { food: "eggs", g: 110 }, { food: "banana", g: 120 }] },
  { name: "Soft pap with amasi and eggs", slot: "breakfast", quick: true, tags: ["egg", "dairy"], items: [{ food: "pap-soft", g: 300 }, { food: "amasi", g: 250 }, { food: "eggs", g: 110 }] },
  { name: "Greek yoghurt, oats and fruit", slot: "breakfast", quick: true, tags: ["dairy"], items: [{ food: "greek-yoghurt", g: 250 }, { food: "oats-dry", g: 40 }, { food: "apple", g: 150 }] },
  { name: "Eggs on wholewheat toast with tomato", slot: "breakfast", quick: true, tags: ["egg"], items: [{ food: "eggs", g: 165 }, { food: "bread-wholewheat", g: 76 }, { food: "tomatoes", g: 120 }] },
  // Lunch
  { name: "Chicken, rice and veg", slot: "lunch", quick: false, tags: ["chicken"], items: [{ food: "chicken-breast", g: 160 }, { food: "rice-brown", g: 180 }, { food: "broccoli", g: 100 }, { food: "carrots", g: 80 }] },
  { name: "Tuna and potato salad", slot: "lunch", quick: true, tags: ["fish"], items: [{ food: "tuna", g: 120 }, { food: "potato", g: 200 }, { food: "tomatoes", g: 120 }, { food: "avocado", g: 50 }] },
  { name: "Pilchards, pap and cabbage", slot: "lunch", quick: true, tags: ["fish"], items: [{ food: "pilchards", g: 200 }, { food: "pap", g: 250 }, { food: "cabbage", g: 150 }] },
  { name: "Samp and beans with chicken thighs", slot: "lunch", quick: false, tags: ["chicken"], items: [{ food: "samp-beans", g: 250 }, { food: "chicken-thigh", g: 120 }, { food: "spinach", g: 100 }] },
  { name: "Sugar beans, rice and chakalaka", slot: "lunch", quick: false, tags: ["vegetarian"], items: [{ food: "sugar-beans", g: 200 }, { food: "rice-white", g: 150 }, { food: "chakalaka", g: 100 }, { food: "eggs", g: 55 }] },
  // Dinner
  { name: "Pap, wors and chakalaka", slot: "dinner", quick: true, tags: ["beef", "pork"], items: [{ food: "pap", g: 250 }, { food: "boerewors", g: 100 }, { food: "chakalaka", g: 100 }, { food: "spinach", g: 100 }] },
  { name: "Lean mince, pasta and green beans", slot: "dinner", quick: true, tags: ["beef"], items: [{ food: "beef-mince-lean", g: 150 }, { food: "pasta", g: 180 }, { food: "tomatoes", g: 120 }, { food: "green-beans", g: 100 }] },
  { name: "Grilled hake, sweet potato and broccoli", slot: "dinner", quick: false, tags: ["fish"], items: [{ food: "hake", g: 200 }, { food: "sweet-potato", g: 200 }, { food: "broccoli", g: 120 }, { food: "olive-oil", g: 10 }] },
  { name: "Chicken thighs, samp and morogo", slot: "dinner", quick: false, tags: ["chicken"], items: [{ food: "chicken-thigh", g: 180 }, { food: "samp", g: 200 }, { food: "morogo", g: 100 }] },
  { name: "Steak, potatoes and butternut", slot: "dinner", quick: false, tags: ["beef"], items: [{ food: "beef-steak", g: 180 }, { food: "potato", g: 200 }, { food: "butternut", g: 150 }] },
  { name: "Lentil and veg stew with rice", slot: "dinner", quick: false, tags: ["vegetarian"], items: [{ food: "lentils", g: 250 }, { food: "rice-brown", g: 150 }, { food: "carrots", g: 100 }, { food: "spinach", g: 100 }] },
  // Snacks
  { name: "Amasi and banana", slot: "snack", quick: true, tags: ["dairy"], items: [{ food: "amasi", g: 250 }, { food: "banana", g: 120 }] },
  { name: "Biltong and an apple", slot: "snack", quick: true, tags: ["beef"], items: [{ food: "biltong", g: 40 }, { food: "apple", g: 150 }] },
  { name: "Greek yoghurt and nuts", slot: "snack", quick: true, tags: ["dairy"], items: [{ food: "greek-yoghurt", g: 175 }, { food: "nuts", g: 20 }] },
  { name: "Whey shake and banana", slot: "snack", quick: true, tags: ["dairy"], items: [{ food: "whey", g: 30 }, { food: "milk", g: 250 }, { food: "banana", g: 120 }] },
  { name: "Boiled eggs and carrots", slot: "snack", quick: true, tags: ["egg"], items: [{ food: "eggs", g: 110 }, { food: "carrots", g: 100 }] },
  { name: "Peanut butter toast", slot: "snack", quick: true, tags: ["vegetarian"], items: [{ food: "bread-wholewheat", g: 38 }, { food: "peanut-butter", g: 16 }] },
];

const RESTRICTION_TAGS: [RegExp, string[]][] = [
  [/pork/, ["pork"]],
  [/beef|red meat/, ["beef"]],
  [/fish|seafood|pescatarian/, ["fish"]],
  [/dairy|lactose|milk/, ["dairy"]],
  [/egg/, ["egg"]],
  [/chicken|poultry/, ["chicken"]],
  [/vegetarian|vegan/, ["beef", "pork", "fish", "chicken"]],
];

export interface PlannedMeal {
  name: string;
  slot: MealSlot;
  items: { food: Food; grams: number }[];
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  cost: number;
}

export interface PlanInput {
  foods: Food[];
  calories: number;
  protein: number;
  budgetPerDay: number | null;
  quickOnly: boolean;
  restrictions: string;
  variant: number;
}

const total = (items: { food: Food; grams: number }[]) =>
  items.reduce(
    (s, i) => {
      const m = macrosFor(i.food, i.grams);
      return { kcal: s.kcal + m.kcal, protein: s.protein + m.protein_g, carbs: s.carbs + m.carbs_g, fat: s.fat + m.fat_g, cost: s.cost + ((i.food.price_zar_per_kg ?? 0) * i.grams) / 1000 };
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0, cost: 0 },
  );

/** Deterministic daily plan: picks one template per slot, then scales portions toward the calorie target. */
export function planDay(i: PlanInput): { meals: PlannedMeal[]; totals: ReturnType<typeof total>; notes: string[] } {
  const byId = new Map(i.foods.map((f) => [f.id.replace(/^seed:/, ""), f]));
  // custom corrections share names with seeds; map seed ids to the merged list by name
  for (const s of i.foods) if (s.custom) {
    const seed = [...byId.entries()].find(([, f]) => !f.custom && f.name.toLowerCase() === s.name.toLowerCase());
    if (seed) byId.set(seed[0], s);
  }
  const blocked = new Set<string>();
  const r = i.restrictions.toLowerCase();
  RESTRICTION_TAGS.forEach(([re, tags]) => re.test(r) && tags.forEach((t) => blocked.add(t)));
  const notes: string[] = [];
  const slots: MealSlot[] = ["breakfast", "lunch", "dinner", "snack"];
  let items: { slot: MealSlot; name: string; items: { food: Food; grams: number }[] }[] = slots.map((slot, k) => {
    let opts = T.filter((t) => t.slot === slot && !t.tags.some((x) => blocked.has(x)) && (!i.quickOnly || t.quick) && t.items.every((it) => byId.has(it.food)));
    if (!opts.length) opts = T.filter((t) => t.slot === slot && t.items.every((it) => byId.has(it.food)));
    const withCost = opts.map((t) => ({ t, c: total(t.items.map((it) => ({ food: byId.get(it.food)!, grams: it.g }))).cost }));
    if (i.budgetPerDay) withCost.sort((a, b) => a.c - b.c);
    const pool = i.budgetPerDay ? withCost.slice(0, Math.max(2, Math.ceil(withCost.length / 2))) : withCost;
    const pick = pool[(i.variant + k) % pool.length].t;
    return { slot, name: pick.name, items: pick.items.map((it) => ({ food: byId.get(it.food)!, grams: it.g })) };
  });
  // Scale protein foods toward the protein target, then carbs/fats toward the calorie target (portions stay realistic).
  const isProt = (f: Food) => f.category === "protein" || (f.category === "dairy" && f.protein_100g >= 8);
  const isVeg = (f: Food) => f.category === "vegetable";
  const all0 = items.flatMap((m) => m.items);
  const p0 = total(all0.filter((x) => isProt(x.food))).protein;
  const fp = Math.max(0.7, Math.min(1.6, (i.protein * 0.85) / Math.max(1, p0)));
  items = items.map((m) => ({ ...m, items: m.items.map((x) => (isProt(x.food) ? { ...x, grams: Math.round((x.grams * fp) / 5) * 5 } : x)) }));
  const fixedK = total(items.flatMap((m) => m.items).filter((x) => isProt(x.food) || isVeg(x.food))).kcal;
  const flexK = total(items.flatMap((m) => m.items).filter((x) => !isProt(x.food) && !isVeg(x.food))).kcal;
  const fc = Math.max(0.5, Math.min(1.8, (i.calories - fixedK) / Math.max(1, flexK)));
  items = items.map((m) => ({ ...m, items: m.items.map((x) => (!isProt(x.food) && !isVeg(x.food) ? { ...x, grams: Math.max(5, Math.round((x.grams * fc) / 5) * 5) } : x)) }));
  let t1 = total(items.flatMap((m) => m.items));
  // Protein top-up with a cheap source if short
  if (t1.protein < i.protein * 0.92) {
    const order = ["eggs", "pilchards", "amasi", "greek-yoghurt", "tuna", "chicken-thigh", "whey"].map((id) => byId.get(id)).filter((x): x is Food => !!x);
    const allowed = order.filter((fd) => !(blocked.has("egg") && fd.id.includes("eggs")) && !(blocked.has("dairy") && ["amasi", "greek-yoghurt", "whey"].some((d) => fd.id.includes(d))) && !(blocked.has("fish") && ["pilchards", "tuna"].some((d) => fd.id.includes(d))) && !(blocked.has("chicken") && fd.id.includes("chicken")));
    const src = allowed[i.variant % Math.max(1, allowed.length)];
    if (src) {
      const need = i.protein - t1.protein;
      const grams = Math.min(300, Math.round(((need / src.protein_100g) * 100) / 10) * 10);
      items.find((m) => m.slot === "snack")!.items.push({ food: src, grams });
      notes.push(`Added ${grams} g ${src.name.toLowerCase()} to reach your protein target.`);
      t1 = total(items.flatMap((m) => m.items));
    }
  }
  const meals: PlannedMeal[] = items.map((m) => {
    const t = total(m.items);
    return { name: m.name, slot: m.slot, items: m.items, kcal: Math.round(t.kcal), protein: Math.round(t.protein), carbs: Math.round(t.carbs), fat: Math.round(t.fat), cost: Math.round(t.cost) };
  });
  if (i.budgetPerDay && t1.cost > i.budgetPerDay) notes.push(`Estimated cost R${Math.round(t1.cost)} is above your R${i.budgetPerDay} budget. Try another variation, or swap in pap, beans, eggs and pilchards.`);
  return { meals, totals: t1, notes };
}
