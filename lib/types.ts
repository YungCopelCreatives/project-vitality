// Row types shared by the device store and Supabase. Column names match supabase/migrations.

export type ISODate = string; // YYYY-MM-DD
export type ISODateTime = string;

export interface BaseRow {
  id: string;
  user_id?: string | null;
  created_at?: ISODateTime;
}

export type Sex = "male" | "female";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "very" | "athlete";
export type Experience = "beginner" | "intermediate" | "advanced";
export type Equipment = "full_gym" | "home_dumbbells" | "bodyweight";

export interface Profile extends BaseRow {
  first_name: string;
  birth_year: number | null;
  age: number;
  sex: Sex;
  height_cm: number;
  start_weight_kg: number;
  body_type: string;
  country: string;
  currency: string;
  units: "metric";
  language: string;
  activity_level: ActivityLevel;
  experience: Experience;
  equipment: Equipment;
  training_days: number;
  session_minutes: number;
  injuries: string;
  food_preferences: string;
  dietary_restrictions: string;
  sleep_hours: number;
  exercise_frequency: number;
  onboarded: boolean;
  avatar_url?: string | null;
}

export interface UserGoals extends BaseRow {
  primary_goal: string;
  secondary_goal: string;
  third_goal: string;
  target_weight_kg: number;
  milestones: number[];
  daily_steps: number;
  deficit_kcal: number;
  protein_g_per_kg: number;
  water_ml: number;
  calorie_override: number | null;
  protein_override: number | null;
}

export interface UserPreferences extends BaseRow {
  performance_enabled: boolean; // explicit opt-in to sexual-health tracking
  performance_consent_at: ISODateTime | null;
  show_wellness_on_home: boolean;
  performance_lock: boolean; // blur Performance until tapped
  photo_consent_at: ISODateTime | null;
  notifications: Record<string, boolean>;
  reminder_times: Record<string, string>;
  ai_enabled: boolean; // always false by default; no AI provider is wired in
}

export interface WeightEntry extends BaseRow {
  date: ISODate;
  weight_kg: number;
  note?: string | null;
}

export interface BodyMeasurement extends BaseRow {
  date: ISODate;
  waist_navel_cm: number | null;
  waist_narrow_cm: number | null;
  hip_cm: number | null;
  neck_cm: number | null;
  chest_cm: number | null;
  arm_cm: number | null;
  body_fat_pct: number | null;
  body_fat_method: "manual" | "navy_estimate" | null;
}

export interface ProgressPhoto extends BaseRow {
  date: ISODate;
  view: "front" | "side" | "back";
  storage_path: string; // Supabase storage path or device blob key
  note?: string | null;
}

export interface Food extends BaseRow {
  name: string;
  category: "protein" | "carb" | "vegetable" | "fat" | "fruit" | "dairy" | "other";
  kcal_100g: number;
  protein_100g: number;
  carbs_100g: number;
  fat_100g: number;
  fibre_100g: number;
  serving_g: number;
  serving_label: string;
  price_zar_per_kg?: number | null;
  estimated: boolean;
  custom?: boolean;
}

export type MealSlot = "breakfast" | "lunch" | "dinner" | "snack";

export interface MealEntry extends BaseRow {
  date: ISODate;
  slot: MealSlot;
  food_id: string;
  food_name: string;
  grams: number;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fibre_g: number;
  logged_at: ISODateTime;
}

export interface SavedMeal extends BaseRow {
  name: string;
  slot: MealSlot;
  items: { food_id: string; grams: number }[];
  favourite: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  muscles: string[];
  equipment: Equipment[];
  difficulty: Experience;
  pattern: "squat" | "hinge" | "push" | "pull" | "lunge" | "core" | "carry" | "cardio";
  instructions: string[];
  default_sets: number;
  default_reps: string;
  rest_s: number;
  cue?: string;
}

export interface PlannedExercise {
  exercise_id: string;
  sets: number;
  reps: string;
  rest_s: number;
}

export interface Workout extends BaseRow {
  name: string;
  programme: string;
  day_index: number;
  focus: string;
  exercises: PlannedExercise[];
  estimated_minutes: number;
  active: boolean;
}

export interface WorkoutSession extends BaseRow {
  workout_id: string | null;
  name: string;
  started_at: ISODateTime;
  ended_at: ISODateTime | null;
  paused_ms: number;
  status: "active" | "paused" | "completed" | "cancelled";
  pain_reported: boolean;
  recovery_rating: number | null; // 1-5
  date: ISODate;
}

export interface WorkoutSet extends BaseRow {
  session_id: string;
  exercise_id: string;
  set_index: number;
  weight_kg: number;
  reps: number;
  completed: boolean;
  rpe: number | null;
  date: ISODate;
}

export interface ActivityEntry extends BaseRow {
  date: ISODate;
  steps: number | null;
  type: "steps" | "walk" | "incline_walk" | "cycle" | "swim" | "jog" | "intervals" | "other";
  minutes: number | null;
  intensity: "easy" | "zone2" | "hard" | null;
  kcal: number | null;
  resting_hr: number | null;
}

export interface SleepEntry extends BaseRow {
  date: ISODate;
  hours: number;
  quality: number; // 1-5
  stress: number; // 1-5
  fatigue: number; // 1-5
  energy: number; // 1-5
  rest_day: boolean;
}

// SENSITIVE. Owner-only RLS. Never shown on public surfaces, never sent anywhere else.
export interface WellnessEntry extends BaseRow {
  date: ISODate;
  libido: number | null;
  morning_erections: number | null; // count in the last 7 days, 0-7
  erection_quality: number | null;
  confidence: number | null;
  energy: number | null;
  stress: number | null;
  sleep: number | null;
  satisfaction: number | null;
  persistent_difficulty: boolean;
  note?: string | null;
}

export interface PelvicFloorSession extends BaseRow {
  date: ISODate;
  routine: "beginner" | "intermediate" | "relaxation";
  minutes: number;
  discomfort: boolean;
}

export interface DailyLog extends BaseRow {
  date: ISODate;
  water_ml: number;
  checklist: Record<string, boolean>;
}

export interface LabResult extends BaseRow {
  date: ISODate;
  test: string;
  value: string;
  unit: string;
  reference_range: string;
  clinician_note: string;
}

export interface Reminder extends BaseRow {
  kind: string;
  time: string;
  enabled: boolean;
}

export interface TableMap {
  profiles: Profile;
  user_goals: UserGoals;
  user_preferences: UserPreferences;
  weight_entries: WeightEntry;
  body_measurements: BodyMeasurement;
  progress_photos: ProgressPhoto;
  food_database: Food;
  meals: SavedMeal;
  meal_entries: MealEntry;
  workouts: Workout;
  workout_sessions: WorkoutSession;
  workout_sets: WorkoutSet;
  activity_entries: ActivityEntry;
  sleep_entries: SleepEntry;
  wellness_entries: WellnessEntry;
  pelvic_floor_sessions: PelvicFloorSession;
  daily_logs: DailyLog;
  lab_results: LabResult;
  reminders: Reminder;
}

export type TableName = keyof TableMap;
