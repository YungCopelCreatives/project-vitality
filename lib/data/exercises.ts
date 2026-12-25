import type { Equipment, Exercise, Experience } from "@/lib/types";

const G: Equipment[] = ["full_gym"];
const GD: Equipment[] = ["full_gym", "home_dumbbells"];
const ALL: Equipment[] = ["full_gym", "home_dumbbells", "bodyweight"];

export const EXERCISES: Exercise[] = [
  // Squat pattern
  { id: "back-squat", name: "Barbell back squat", muscles: ["Quads", "Glutes", "Core"], equipment: G, difficulty: "intermediate", pattern: "squat", default_sets: 4, default_reps: "6–8", rest_s: 150,
    instructions: ["Bar on upper back, feet shoulder-width, toes slightly out.", "Brace your core, sit down and back between your hips.", "Go as deep as you can with a neutral spine.", "Drive up through the whole foot."], cue: "Chest proud, knees track over toes." },
  { id: "goblet-squat", name: "Goblet squat", muscles: ["Quads", "Glutes"], equipment: GD, difficulty: "beginner", pattern: "squat", default_sets: 3, default_reps: "10–12", rest_s: 90,
    instructions: ["Hold a dumbbell at your chest, elbows under it.", "Squat down between your knees, keeping your torso upright.", "Pause briefly at the bottom, then stand."] },
  { id: "leg-press", name: "Leg press", muscles: ["Quads", "Glutes"], equipment: G, difficulty: "beginner", pattern: "squat", default_sets: 3, default_reps: "10–12", rest_s: 120,
    instructions: ["Feet mid-platform, shoulder-width.", "Lower until your knees reach about 90°, keeping your lower back on the pad.", "Press without locking your knees hard."] },
  { id: "bw-squat", name: "Bodyweight squat", muscles: ["Quads", "Glutes"], equipment: ALL, difficulty: "beginner", pattern: "squat", default_sets: 3, default_reps: "15–20", rest_s: 60,
    instructions: ["Feet shoulder-width, arms forward for balance.", "Sit down and back under control.", "Stand tall and squeeze your glutes."] },
  // Hinge
  { id: "deadlift", name: "Conventional deadlift", muscles: ["Hamstrings", "Glutes", "Back"], equipment: G, difficulty: "intermediate", pattern: "hinge", default_sets: 3, default_reps: "5", rest_s: 180,
    instructions: ["Bar over mid-foot, grip just outside your legs.", "Flat back, lats tight, take the slack out of the bar.", "Push the floor away and stand tall.", "Lower by pushing your hips back."], cue: "Stop the set if your back rounds." },
  { id: "rdl", name: "Romanian deadlift", muscles: ["Hamstrings", "Glutes"], equipment: GD, difficulty: "beginner", pattern: "hinge", default_sets: 3, default_reps: "8–10", rest_s: 120,
    instructions: ["Stand with the weight at your hips, knees soft.", "Push your hips back and slide the weight down your thighs.", "Stop when your hamstrings are stretched, with your back flat.", "Drive your hips forward to stand."] },
  { id: "hip-thrust", name: "Hip thrust", muscles: ["Glutes", "Hamstrings"], equipment: ALL, difficulty: "beginner", pattern: "hinge", default_sets: 3, default_reps: "10–12", rest_s: 90,
    instructions: ["Upper back on a bench, feet flat.", "Drive your hips up until your body is straight from knees to shoulders.", "Pause and squeeze, then lower."] },
  // Push
  { id: "bench-press", name: "Barbell bench press", muscles: ["Chest", "Triceps", "Shoulders"], equipment: G, difficulty: "intermediate", pattern: "push", default_sets: 4, default_reps: "6–8", rest_s: 150,
    instructions: ["Eyes under the bar, shoulder blades pinched, feet planted.", "Lower to your mid-chest with elbows about 45°.", "Press up and slightly back."], cue: "Use a spotter or safety pins for heavy sets." },
  { id: "db-bench", name: "Dumbbell bench press", muscles: ["Chest", "Triceps"], equipment: GD, difficulty: "beginner", pattern: "push", default_sets: 3, default_reps: "8–12", rest_s: 120,
    instructions: ["Lie on a bench, dumbbells over your chest.", "Lower until your elbows are just below the bench.", "Press up and together."] },
  { id: "incline-db-press", name: "Incline dumbbell press", muscles: ["Upper chest", "Shoulders"], equipment: GD, difficulty: "beginner", pattern: "push", default_sets: 3, default_reps: "8–12", rest_s: 90,
    instructions: ["Set the bench to 30°.", "Lower the dumbbells to your upper chest.", "Press up without clanking them together."] },
  { id: "ohp", name: "Overhead shoulder press", muscles: ["Shoulders", "Triceps"], equipment: GD, difficulty: "intermediate", pattern: "push", default_sets: 3, default_reps: "6–10", rest_s: 120,
    instructions: ["Stand braced, weights at shoulder height.", "Press overhead until your arms are straight and biceps are by your ears.", "Lower under control."] },
  { id: "push-up", name: "Push-up", muscles: ["Chest", "Triceps", "Core"], equipment: ALL, difficulty: "beginner", pattern: "push", default_sets: 3, default_reps: "8–15", rest_s: 75,
    instructions: ["Hands just wider than your shoulders, body in a straight line.", "Lower your chest to just above the floor.", "Push back up. Elevate your hands to make it easier."] },
  { id: "dips", name: "Dips", muscles: ["Chest", "Triceps"], equipment: G, difficulty: "intermediate", pattern: "push", default_sets: 3, default_reps: "6–12", rest_s: 90,
    instructions: ["Support yourself on the bars, arms straight.", "Lower until your upper arms are about parallel to the floor.", "Press back up. Skip these if your shoulders hurt."] },
  // Pull
  { id: "pull-up", name: "Pull-up", muscles: ["Lats", "Biceps"], equipment: ["full_gym", "home_dumbbells"], difficulty: "intermediate", pattern: "pull", default_sets: 3, default_reps: "5–10", rest_s: 120,
    instructions: ["Hang with an overhand grip, shoulders engaged.", "Pull until your chin clears the bar.", "Lower all the way. Use a band or assisted machine if needed."] },
  { id: "lat-pulldown", name: "Lat pulldown", muscles: ["Lats", "Biceps"], equipment: G, difficulty: "beginner", pattern: "pull", default_sets: 3, default_reps: "10–12", rest_s: 90,
    instructions: ["Grip slightly wider than your shoulders.", "Pull the bar to your upper chest, leading with your elbows.", "Control the bar back up."] },
  { id: "barbell-row", name: "Barbell row", muscles: ["Upper back", "Lats"], equipment: G, difficulty: "intermediate", pattern: "pull", default_sets: 4, default_reps: "6–10", rest_s: 120,
    instructions: ["Hinge to about 45° with a flat back.", "Row the bar to your lower ribs.", "Lower under control."] },
  { id: "db-row", name: "One-arm dumbbell row", muscles: ["Lats", "Upper back"], equipment: GD, difficulty: "beginner", pattern: "pull", default_sets: 3, default_reps: "10–12", rest_s: 75,
    instructions: ["Hand and knee on a bench, back flat.", "Row the dumbbell toward your hip.", "Lower fully and repeat on both sides."] },
  { id: "seated-row", name: "Seated cable row", muscles: ["Mid back", "Lats"], equipment: G, difficulty: "beginner", pattern: "pull", default_sets: 3, default_reps: "10–12", rest_s: 90,
    instructions: ["Sit tall, slight knee bend.", "Pull the handle to your stomach, squeezing your shoulder blades.", "Return slowly."] },
  { id: "inverted-row", name: "Inverted row (table or bar)", muscles: ["Upper back", "Biceps"], equipment: ALL, difficulty: "beginner", pattern: "pull", default_sets: 3, default_reps: "8–12", rest_s: 75,
    instructions: ["Lie under a sturdy table or low bar and grip the edge.", "Keep your body straight and pull your chest up.", "Lower slowly."] },
  // Lunge
  { id: "walking-lunge", name: "Walking lunge", muscles: ["Quads", "Glutes"], equipment: ALL, difficulty: "beginner", pattern: "lunge", default_sets: 3, default_reps: "10 / leg", rest_s: 90,
    instructions: ["Step forward and lower until both knees reach about 90°.", "Drive through your front heel into the next step.", "Hold dumbbells to progress."] },
  { id: "split-squat", name: "Bulgarian split squat", muscles: ["Quads", "Glutes"], equipment: ALL, difficulty: "intermediate", pattern: "lunge", default_sets: 3, default_reps: "8 / leg", rest_s: 90,
    instructions: ["Rear foot on a bench, front foot forward.", "Lower straight down under control.", "Drive up through your front foot."] },
  // Core (develops strength; doesn't burn belly fat directly)
  { id: "plank", name: "Plank", muscles: ["Core"], equipment: ALL, difficulty: "beginner", pattern: "core", default_sets: 3, default_reps: "30–45 s", rest_s: 45,
    instructions: ["Forearms under your shoulders, body straight.", "Squeeze your glutes and brace as if bracing for a punch.", "Breathe slowly and hold."] },
  { id: "side-plank", name: "Side plank", muscles: ["Obliques"], equipment: ALL, difficulty: "beginner", pattern: "core", default_sets: 2, default_reps: "20–30 s / side", rest_s: 45,
    instructions: ["Elbow under your shoulder, feet stacked.", "Lift your hips into a straight line.", "Hold, then switch sides."] },
  { id: "dead-bug", name: "Dead bug", muscles: ["Deep core"], equipment: ALL, difficulty: "beginner", pattern: "core", default_sets: 3, default_reps: "8 / side", rest_s: 45,
    instructions: ["On your back, arms up, knees bent at 90°.", "Press your lower back into the floor.", "Slowly extend the opposite arm and leg, then return."] },
  { id: "reverse-crunch", name: "Reverse crunch", muscles: ["Lower abs"], equipment: ALL, difficulty: "beginner", pattern: "core", default_sets: 3, default_reps: "10–15", rest_s: 45,
    instructions: ["On your back, knees bent at 90°.", "Curl your hips off the floor toward your chest.", "Lower slowly without swinging."] },
  { id: "cable-crunch", name: "Cable crunch", muscles: ["Abs"], equipment: G, difficulty: "intermediate", pattern: "core", default_sets: 3, default_reps: "12–15", rest_s: 60,
    instructions: ["Kneel facing the cable, rope by your head.", "Crunch your ribs toward your hips.", "Return slowly."] },
  { id: "pallof-press", name: "Pallof press", muscles: ["Obliques", "Anti-rotation"], equipment: GD, difficulty: "beginner", pattern: "core", default_sets: 3, default_reps: "10 / side", rest_s: 45,
    instructions: ["Stand side-on to a cable or band, holding it at your chest.", "Press straight out and resist the twist.", "Return and repeat."] },
  // Carry
  { id: "farmer-carry", name: "Farmer's carry", muscles: ["Grip", "Core", "Traps"], equipment: GD, difficulty: "beginner", pattern: "carry", default_sets: 3, default_reps: "30–40 m", rest_s: 75,
    instructions: ["Pick up heavy dumbbells and stand tall.", "Walk with short, quick steps without leaning.", "Put them down with control."] },
  // Accessories
  { id: "db-curl", name: "Dumbbell curl", muscles: ["Biceps"], equipment: GD, difficulty: "beginner", pattern: "pull", default_sets: 2, default_reps: "10–12", rest_s: 60,
    instructions: ["Elbows by your sides.", "Curl up without swinging.", "Lower slowly."] },
  { id: "tricep-pushdown", name: "Triceps pushdown", muscles: ["Triceps"], equipment: G, difficulty: "beginner", pattern: "push", default_sets: 2, default_reps: "10–12", rest_s: 60,
    instructions: ["Elbows pinned to your sides.", "Press down to full extension.", "Control the return."] },
  { id: "lateral-raise", name: "Lateral raise", muscles: ["Side delts"], equipment: GD, difficulty: "beginner", pattern: "push", default_sets: 3, default_reps: "12–15", rest_s: 60,
    instructions: ["Slight bend in your elbows.", "Raise your arms out to shoulder height.", "Lower slowly."] },
  // Cardio
  { id: "zone2-walk", name: "Incline walk (Zone 2)", muscles: ["Cardio"], equipment: ALL, difficulty: "beginner", pattern: "cardio", default_sets: 1, default_reps: "25–40 min", rest_s: 0,
    instructions: ["Walk briskly, on an incline if available.", "Zone 2 means you can still talk in full sentences (about RPE 3–4 out of 10).", "Keep the pace steady."] },
  { id: "zone2-cycle", name: "Cycling (Zone 2)", muscles: ["Cardio"], equipment: G, difficulty: "beginner", pattern: "cardio", default_sets: 1, default_reps: "25–40 min", rest_s: 0,
    instructions: ["Use moderate resistance at a pace you can hold while talking.", "Keep your cadence around 80–90 rpm."] },
  { id: "intervals", name: "Intervals (bike or run)", muscles: ["Cardio"], equipment: ALL, difficulty: "intermediate", pattern: "cardio", default_sets: 6, default_reps: "30 s hard / 90 s easy", rest_s: 0,
    instructions: ["Warm up for 5 minutes.", "Go hard for 30 s (RPE 8 out of 10, only a few words possible), then 90 s easy.", "Do this at most once or twice a week, and skip it when recovery is low."] },
];

export const EXERCISE_BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));

export const LEVEL_RANK: Record<Experience, number> = { beginner: 0, intermediate: 1, advanced: 2 };

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  full_gym: "Full gym",
  home_dumbbells: "Home: dumbbells and bench",
  bodyweight: "Bodyweight only",
};
