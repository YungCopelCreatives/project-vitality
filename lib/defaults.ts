import type { Profile, UserGoals, UserPreferences } from "@/lib/types";

// Starting profile from the product brief. Every value is editable in onboarding and Profile.
export const DEFAULT_PROFILE: Omit<Profile, "id"> = {
  first_name: "",
  birth_year: null,
  age: 26,
  sex: "male",
  height_cm: 188,
  start_weight_kg: 110,
  body_type: "Muscular with abdominal fat",
  country: "South Africa",
  currency: "ZAR",
  units: "metric",
  language: "English",
  activity_level: "moderate",
  experience: "intermediate",
  equipment: "full_gym",
  training_days: 4,
  session_minutes: 60,
  injuries: "",
  food_preferences: "",
  dietary_restrictions: "",
  sleep_hours: 7,
  exercise_frequency: 3,
  onboarded: false,
};

export const DEFAULT_GOALS: Omit<UserGoals, "id"> = {
  primary_goal: "Reduce belly fat",
  secondary_goal: "Preserve muscle mass",
  third_goal: "Improve sexual health and performance",
  target_weight_kg: 100,
  milestones: [110, 105, 100, 95],
  daily_steps: 8000,
  deficit_kcal: 400,
  protein_g_per_kg: 1.8,
  water_ml: 3000,
  calorie_override: null,
  protein_override: null,
};

export const DEFAULT_PREFERENCES: Omit<UserPreferences, "id"> = {
  performance_enabled: false,
  performance_consent_at: null,
  show_wellness_on_home: false,
  performance_lock: true,
  photo_consent_at: null,
  notifications: {
    weigh_in: false,
    water: false,
    workout: false,
    meals: false,
    bedtime: false,
    measurements: false,
  },
  reminder_times: {
    weigh_in: "07:00",
    water: "11:00",
    workout: "17:30",
    meals: "19:30",
    bedtime: "22:00",
    measurements: "08:00",
  },
  ai_enabled: false,
};
