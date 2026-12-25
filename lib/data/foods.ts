import type { Food } from "@/lib/types";

// South African starter food list. Values are ESTIMATES per 100 g as eaten (cooked unless stated), drawn from
// typical published composition tables. Prices are rough Dec 2026 retail estimates in ZAR per kg as eaten, kept by
// hand. Both can be corrected in the app: an edit saves your own copy of the food.
type Seed = [id: string, name: string, cat: Food["category"], kcal: number, p: number, c: number, f: number, fibre: number, servingG: number, servingLabel: string, zarKg: number];

const SEEDS: Seed[] = [
  // Proteins
  ["chicken-breast", "Chicken breast, grilled (skinless)", "protein", 165, 31, 0, 3.6, 0, 150, "1 breast (150 g)", 95],
  ["chicken-thigh", "Chicken thighs, cooked (skinless)", "protein", 209, 26, 0, 10.9, 0, 120, "2 thighs (120 g)", 65],
  ["eggs", "Eggs, boiled or scrambled", "protein", 143, 12.6, 0.7, 9.5, 0, 110, "2 large eggs", 47],
  ["beef-mince-lean", "Lean beef mince, cooked", "protein", 217, 26, 0, 12, 0, 120, "1 portion (120 g)", 120],
  ["beef-steak", "Beef steak, lean, grilled", "protein", 190, 29, 0, 8, 0, 150, "1 steak (150 g)", 170],
  ["boerewors", "Boerewors (wors), braaied", "protein", 290, 16, 3, 24, 0, 100, "1 piece (100 g)", 110],
  ["hake", "Hake, grilled", "protein", 105, 22, 0, 1.5, 0, 150, "1 fillet (150 g)", 110],
  ["tuna", "Tuna in water, drained", "protein", 116, 26, 0, 1, 0, 120, "1 tin drained (120 g)", 175],
  ["pilchards", "Pilchards / sardines in tomato sauce", "protein", 150, 18, 2, 8, 0, 100, "¼ tin (100 g)", 75],
  ["whey", "Whey protein powder", "protein", 400, 80, 8, 6, 0, 30, "1 scoop (30 g)", 450],
  ["biltong", "Biltong, lean beef", "protein", 300, 55, 3, 6, 0, 30, "Small handful (30 g)", 450],
  ["greek-yoghurt", "Greek yoghurt, plain low-fat", "dairy", 73, 10, 4, 2, 0, 175, "1 tub (175 g)", 60],
  ["amasi", "Amasi (maas)", "dairy", 65, 3.3, 4.5, 3.5, 0, 250, "1 cup (250 ml)", 25],
  ["milk", "Milk, low fat 2%", "dairy", 50, 3.4, 4.8, 2, 0, 250, "1 cup (250 ml)", 22],
  ["cheddar", "Cheddar cheese", "dairy", 400, 25, 1.3, 33, 0, 30, "1 slice (30 g)", 160],
  ["sugar-beans", "Sugar beans, cooked", "protein", 120, 8, 21, 0.5, 6, 150, "¾ cup (150 g)", 25],
  ["baked-beans", "Baked beans in tomato sauce", "protein", 80, 5, 13, 0.5, 4, 200, "½ tin (200 g)", 35],
  ["lentils", "Lentils, cooked", "protein", 116, 9, 20, 0.4, 8, 150, "¾ cup (150 g)", 30],
  // Carbohydrates
  ["pap", "Pap (stiff maize porridge)", "carb", 110, 2.5, 24, 0.4, 1, 250, "1 cup (250 g)", 4],
  ["pap-soft", "Soft maize porridge (breakfast pap)", "carb", 55, 1.3, 12, 0.2, 0.5, 300, "1 bowl (300 g)", 4],
  ["rice-white", "White rice, cooked", "carb", 130, 2.7, 28, 0.3, 0.4, 180, "1 cup (180 g)", 10],
  ["rice-brown", "Brown rice, cooked", "carb", 112, 2.6, 23, 0.9, 1.8, 180, "1 cup (180 g)", 14],
  ["samp", "Samp, cooked", "carb", 100, 2.5, 21, 0.5, 2, 200, "1 cup (200 g)", 8],
  ["samp-beans", "Samp and beans (umngqusho)", "carb", 120, 5, 22, 0.6, 4, 250, "1 cup (250 g)", 10],
  ["potato", "Potatoes, boiled", "carb", 87, 1.9, 20, 0.1, 1.8, 200, "2 medium (200 g)", 20],
  ["sweet-potato", "Sweet potato, boiled", "carb", 86, 1.6, 20, 0.1, 3, 200, "1 medium (200 g)", 25],
  ["oats-dry", "Oats, dry", "carb", 380, 13, 60, 7, 10, 50, "½ cup dry (50 g)", 40],
  ["oats-cooked", "Oats porridge, made with water", "carb", 71, 2.5, 12, 1.5, 1.7, 300, "1 bowl (300 g)", 7],
  ["bread-wholewheat", "Wholewheat bread", "carb", 245, 10, 41, 3.4, 7, 76, "2 slices (76 g)", 30],
  ["pasta", "Pasta, cooked", "carb", 158, 5.8, 31, 0.9, 1.8, 200, "1 cup (200 g)", 12],
  // Vegetables
  ["spinach", "Spinach, cooked", "vegetable", 23, 3, 3.8, 0.3, 2.4, 100, "1 cup (100 g)", 50],
  ["morogo", "Morogo (wild spinach), cooked", "vegetable", 35, 4, 5, 0.5, 3, 100, "1 cup (100 g)", 40],
  ["cabbage", "Cabbage, cooked", "vegetable", 23, 1.3, 5.5, 0.1, 1.9, 150, "1 cup (150 g)", 15],
  ["broccoli", "Broccoli, steamed", "vegetable", 35, 2.4, 7, 0.4, 3.3, 100, "1 cup (100 g)", 70],
  ["carrots", "Carrots", "vegetable", 41, 0.9, 10, 0.2, 2.8, 100, "1 large (100 g)", 18],
  ["green-beans", "Green beans, cooked", "vegetable", 31, 1.8, 7, 0.1, 2.7, 100, "1 cup (100 g)", 50],
  ["tomatoes", "Tomatoes", "vegetable", 18, 0.9, 3.9, 0.2, 1.2, 120, "1 medium (120 g)", 30],
  ["butternut", "Butternut, roasted", "vegetable", 45, 1, 12, 0.1, 2, 150, "1 cup (150 g)", 20],
  ["chakalaka", "Chakalaka", "vegetable", 70, 2, 10, 2.5, 3, 100, "½ cup (100 g)", 35],
  // Fats and fruit
  ["avocado", "Avocado", "fat", 160, 2, 9, 15, 7, 70, "½ avocado (70 g)", 60],
  ["olive-oil", "Olive oil", "fat", 884, 0, 0, 100, 0, 10, "2 tsp (10 g)", 180],
  ["peanut-butter", "Peanut butter", "fat", 590, 25, 20, 50, 6, 16, "1 tbsp (16 g)", 80],
  ["nuts", "Mixed nuts, unsalted", "fat", 600, 18, 20, 52, 7, 30, "Small handful (30 g)", 220],
  ["banana", "Banana", "fruit", 89, 1.1, 23, 0.3, 2.6, 120, "1 medium (120 g)", 25],
  ["apple", "Apple", "fruit", 52, 0.3, 14, 0.2, 2.4, 150, "1 medium (150 g)", 30],
  ["orange", "Orange", "fruit", 47, 0.9, 12, 0.1, 2.4, 150, "1 medium (150 g)", 28],
];

export const SEED_FOODS: Food[] = SEEDS.map(([id, name, category, kcal, p, c, f, fibre, serving_g, serving_label, zar]) => ({
  id: `seed:${id}`,
  name,
  category,
  kcal_100g: kcal,
  protein_100g: p,
  carbs_100g: c,
  fat_100g: f,
  fibre_100g: fibre,
  serving_g,
  serving_label,
  price_zar_per_kg: zar,
  estimated: true,
}));

export const FOOD_CATEGORY_LABEL: Record<Food["category"], string> = {
  protein: "Protein",
  carb: "Carbohydrate",
  vegetable: "Vegetable",
  fat: "Fats",
  fruit: "Fruit",
  dairy: "Dairy",
  other: "Other",
};
