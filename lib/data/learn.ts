export interface Article {
  slug: string;
  title: string;
  group: "body" | "performance" | "recovery";
  private?: boolean; // shown only inside the Men's Performance area
  minutes: number;
  summary: string;
  sections: { h: string; p: string[] }[];
}

const SEE_A_DOCTOR =
  "See a doctor or clinic if erection difficulties last longer than a few weeks, appear suddenly, or come with chest pain, shortness of breath, numbness, pain, or blood in urine or semen. Erection problems can be an early sign of heart disease or diabetes, so getting checked is the strong, sensible move.";

export const ARTICLES: Article[] = [
  {
    slug: "belly-fat-strategy", title: "Belly fat strategy", group: "body", minutes: 4,
    summary: "Why you can't spot-reduce, and what actually shrinks your waist.",
    sections: [
      { h: "Spot reduction doesn't work", p: ["Crunches strengthen your abs but don't burn the fat over them. Studies that trained one area found fat loss across the whole body, not under the muscle being worked.", "Belly fat comes off when total body fat comes down: a modest calorie deficit kept up for months."] },
      { h: "What the app tracks instead", p: ["Waist at the navel is the best everyday signal for abdominal fat. If your waist is falling and your strength is holding, you're losing fat and keeping muscle, even when the scale is slow.", "Weight swings 1–2 kg day to day from water, salt, carbs and gut content, so the app uses 7-day averages."] },
      { h: "The plan", p: ["Eat 300–500 kcal below maintenance. Never crash diet.", "Eat high protein (about 1.6–2.2 g per kg of target weight) to protect muscle.", "Lift 3–4 times a week so your body has a reason to keep muscle.", "Walk 8,000+ steps a day. Daily movement burns more than most people's gym sessions.", "Sleep 7–9 hours. Short sleep increases hunger and muscle loss during dieting."] },
    ],
  },
  {
    slug: "measuring-guide", title: "How to measure consistently", group: "body", minutes: 2,
    summary: "Same time, same tape, same spot, so the trend means something.",
    sections: [
      { h: "Waist", p: ["Measure in the morning, after the toilet, before eating.", "Stand relaxed and breathe out normally. Don't suck in.", "Run the tape horizontally around your navel, snug but not pressing into the skin.", "Take two readings and log the average. Measure once a week on the same day."] },
      { h: "Neck and hips (optional)", p: ["Neck: just below the Adam's apple, tape sloping slightly down at the front.", "Hips: around the widest part of your buttocks, feet together."] },
      { h: "Weight", p: ["Weigh daily or a few times a week, first thing in the morning on the same scale. The 7-day average is the number that matters."] },
    ],
  },
  {
    slug: "bmi-muscular", title: "BMI and muscular bodies", group: "body", minutes: 2,
    summary: "BMI can't tell muscle from fat, so read it alongside your waist.",
    sections: [
      { h: "What BMI misses", p: ["BMI is weight divided by height squared. It can't tell muscle from fat, so muscular men often land in the 'above range' groups even when they're fairly lean.", "Waist-to-height ratio is often more useful: under 0.5 is generally considered lower risk."] },
      { h: "Body-fat estimates", p: ["The circumference (US Navy) method gives a rough estimate that's often 3–4 percentage points out either way. Use it to see the trend, not as a diagnosis."] },
    ],
  },
  {
    slug: "core-training", title: "Core training: what it does", group: "body", minutes: 2,
    summary: "A strong core protects your back and helps your lifts. It doesn't burn belly fat.",
    sections: [
      { h: "Why train it", p: ["Planks, dead bugs and Pallof presses teach your trunk to resist movement, which protects your spine when squatting, deadlifting and carrying.", "Abs become visible as body fat drops. Training makes them thicker but doesn't uncover them."] },
    ],
  },
  {
    slug: "cardio-intensity", title: "Zone 2 and the talk test", group: "body", minutes: 3,
    summary: "How hard is hard enough, without a heart-rate monitor.",
    sections: [
      { h: "Rate of perceived exertion (RPE)", p: ["RPE 1–10 is how hard it feels. Zone 2 is about 3–4: breathing harder, but you can still talk in full sentences.", "Intervals are around 8: only a few words at a time."] },
      { h: "How much", p: ["Most of your weekly cardio (about 80%) should be easy Zone 2. That builds your heart and circulation and is easy to recover from while dieting.", "One or two short interval sessions a week is plenty. Skip them when sleep or recovery is poor."] },
    ],
  },
  // Men's Performance (private area)
  {
    slug: "erectile-health", title: "Erectile health: the basics", group: "performance", private: true, minutes: 4,
    summary: "Erections depend on blood flow, nerves, hormones and mood, and lifestyle touches all four.",
    sections: [
      { h: "How it works", p: ["An erection is a blood-flow event: arteries relax, blood fills the erectile tissue, and veins are compressed to hold it there. Anything that harms blood vessels, nerves or hormones, or adds stress, can affect it."] },
      { h: "Lifestyle factors with good evidence", p: ["Regular aerobic exercise, losing excess abdominal fat, not smoking, moderate alcohol, good sleep and managing stress are all linked to better erectile function in research.", "Improvements tend to come over months, not days, and aren't guaranteed. Some causes need medical treatment."] },
      { h: "Medical factors", p: ["Diabetes, high blood pressure, high cholesterol, some medications (including certain antidepressants and blood-pressure drugs), low testosterone, and pelvic or prostate surgery can all play a part.", "Never stop a prescribed medication without speaking to the prescriber."] },
      { h: "When to get checked", p: [SEE_A_DOCTOR] },
    ],
  },
  {
    slug: "circulation", title: "Blood circulation and your heart", group: "performance", private: true, minutes: 3,
    summary: "Penile arteries are small, so they often show vascular problems early.",
    sections: [
      { h: "The link", p: ["The arteries supplying the penis are narrower than the heart's, so reduced blood flow can show up there first. That's why erection changes can be an early warning sign worth taking seriously."] },
      { h: "What helps", p: ["Aerobic exercise most days, a high-fibre diet with plenty of vegetables and legumes, keeping blood pressure in range, and not smoking.", "If you have a blood-pressure cuff or a clinic reading, you can log it in Recovery's lab journal."] },
    ],
  },
  {
    slug: "cardio-performance", title: "Cardiovascular fitness and stamina", group: "performance", private: true, minutes: 3,
    summary: "Fitter heart, better stamina, in bed and out.",
    sections: [
      { h: "Why fitness matters", p: ["Sex is physical activity. Better aerobic fitness means less breathlessness and fatigue, and studies link regular exercise with better erectile function, especially in men who start out inactive.", "Cardio alone doesn't cure erectile dysfunction, but it's one of the most useful lifestyle levers."] },
      { h: "A simple target", p: ["Aim for 150+ minutes a week of moderate cardio: brisk walks, cycling or swimming. Track it here."] },
    ],
  },
  {
    slug: "sleep-recovery", title: "Sleep and recovery", group: "recovery", minutes: 3,
    summary: "The cheapest performance booster there is.",
    sections: [
      { h: "Why it matters", p: ["Short sleep is linked to lower testosterone, more hunger, poorer training recovery and lower libido. Most men do best on 7–9 hours."] },
      { h: "Sleep hygiene", p: ["Keep the same wake time every day, weekends included.", "Get morning daylight and avoid caffeine after about 2 pm.", "Keep the room cool, dark and quiet, and put screens away 30–60 minutes before bed.", "Keep alcohol low, since it fragments sleep."] },
    ],
  },
  {
    slug: "stress", title: "Stress management", group: "recovery", minutes: 3,
    summary: "Stress affects your sleep, appetite, recovery and sex drive.",
    sections: [
      { h: "Practical tools", p: ["Slow breathing: in for 4, out for 6, for 5 minutes.", "Walk outdoors, preferably without your phone.", "Book worry time: write down the problem and one next step, then park it.", "Talk to someone. Persistent low mood or anxiety deserves professional support."] },
    ],
  },
  {
    slug: "pelvic-floor", title: "Pelvic-floor health for men", group: "performance", private: true, minutes: 4,
    summary: "Strength and relaxation both matter. More isn't always better.",
    sections: [
      { h: "Finding the muscles", p: ["Imagine stopping the flow of urine and holding in wind at the same time. That gentle lift and squeeze is your pelvic floor. Don't practise by actually stopping urine regularly.", "Your buttocks, thighs and abs should stay relaxed, and you keep breathing."] },
      { h: "How to train", p: ["Contract gently for 3–5 seconds, then fully relax for at least as long. Full relaxation is half the exercise.", "Beginner: 10 reps, 2–3 times a day. Intermediate: add longer holds and a few quick flicks.", "Avoid excessive Kegels. Muscles that are too tight can cause pain or problems too."] },
      { h: "Stop and get assessed if", p: ["The exercises cause pain, or you have pelvic, genital or rectal pain, pain with ejaculation, or urinary problems. A pelvic-health physiotherapist can assess whether you need strengthening or, often, relaxation."] },
    ],
  },
  {
    slug: "performance-anxiety", title: "Performance anxiety", group: "performance", private: true, minutes: 3,
    summary: "Common, normal and very treatable.",
    sections: [
      { h: "The cycle", p: ["One difficult moment leads to worry next time. Worry triggers the stress response, which works against arousal, and that confirms the worry. Many men experience this at some point."] },
      { h: "What helps", p: ["Shift the focus from performance to sensation and connection. Use slow breathing before and during intimacy.", "Talk openly with your partner. Reduce alcohol, and avoid porn-fuelled comparison.", "If it persists, a doctor, psychologist or sex therapist can help, and this is very treatable."] },
    ],
  },
  {
    slug: "visible-length", title: "Size, fat pad and visible length", group: "performance", private: true, minutes: 3,
    summary: "The facts, without the false promises.",
    sections: [
      { h: "Anatomical vs visible length", p: ["Part of the penis sits beneath the skin and the fat pad above the pubic bone. When that fat pad is larger, less of the existing shaft is visible."] },
      { h: "What losing fat can and can't do", p: ["Reducing abdominal and pubic fat can reveal more of the length you already have, which can make a noticeable visual difference for some men.", "Weight loss does not physically enlarge the penis. No exercise, pill, cream or device in this app enlarges it either, and products that promise this are not supported by evidence."] },
    ],
  },
  {
    slug: "testosterone", title: "Testosterone: what affects it", group: "recovery", minutes: 3,
    summary: "Many factors affect testosterone, and only a blood test measures it.",
    sections: [
      { h: "Influences", p: ["Sleep, body fat (especially abdominal), overall health, alcohol, some medications, chronic stress and age all affect testosterone."] },
      { h: "What this app won't do", p: ["It won't estimate your testosterone from symptoms or photos, and it won't diagnose deficiency. If you have symptoms (low libido, fatigue, low mood, fewer morning erections), ask a doctor about a morning blood test. You can record clinician-provided results in the lab journal."] },
      { h: "Avoid", p: ["Unregulated 'testosterone boosters' and sexual-enhancement supplements, which can contain hidden prescription drugs. Hormone treatment should only happen under a doctor's care."] },
    ],
  },
];

export const ARTICLE_BY_SLUG = new Map(ARTICLES.map((a) => [a.slug, a]));
export const MEDICAL_ESCALATION = SEE_A_DOCTOR;
