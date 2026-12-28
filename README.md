<div align="center">

# 🏋️ Weekly Routine

**An open source weekly fitness planner: workouts, meals, groceries and meal prep in one mobile app.**

For anyone losing fat while keeping muscle who wants every day planned without thinking about it.

[**Live demo**](https://weekly-routine-app-theta.vercel.app) · [Getting started](#-getting-started) · [Contributing](CONTRIBUTING.md)

[![CI](https://github.com/Notties/weekly-routine-app/actions/workflows/ci.yml/badge.svg)](https://github.com/Notties/weekly-routine-app/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-runtime_&_tests-000000?logo=bun&logoColor=white)
![Local-first](https://img.shields.io/badge/data-localStorage_only-1f74c8)

🇹🇭 The app UI is in Thai · 📱 Mobile-first (centered on larger screens) · ☀️ Light mode

</div>

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/routine.png" width="230" alt="Routine timeline"/><br/><sub><b>Routine</b> · live timeline</sub></td>
    <td align="center"><img src="docs/screenshots/meals.png" width="230" alt="Daily meals"/><br/><sub><b>Meals</b> · calorie & protein rings</sub></td>
    <td align="center"><img src="docs/screenshots/workout.png" width="230" alt="Workout"/><br/><sub><b>Workout</b> · log sets, rest timer</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/menu-pick.png" width="230" alt="Menu basket"/><br/><sub><b>Menu basket</b> · pick dishes for the week</sub></td>
    <td align="center"><img src="docs/screenshots/menu-week.png" width="230" alt="Weekly plan check"/><br/><sub><b>This week</b> · checks with one-tap fixes</sub></td>
    <td align="center"><img src="docs/screenshots/shopping.png" width="230" alt="Shopping list"/><br/><sub><b>Shopping</b> · budget & checklist</sub></td>
  </tr>
</table>

---

## ✨ Features

### 🕒 Routine: your day as a timeline
- Top-to-bottom timeline from wake-up to bedtime with an icon per item
- **Live "now" card**: big clock, what's happening, what's next and how long until it, plus a day-progress bar
- A pulsing **"now" marker** sits at the real time; eaten meals and finished workouts get a ✅

### 🍽️ Meals: daily nutrition at a glance
- **Calorie and protein rings** against today's target, plus carb and fat bars
- Tick meals as eaten, track water bottle by bottle, and log off-plan snacks
- Expand any meal for ingredients (in household units), steps and benefits, or swap it in two taps

### 💪 Workout: log as you lift
- Progress ring showing how many exercises you've logged today
- Per-set kg × reps logging, a **rest timer** on every exercise, and form cues
- **Progression hints**: "last time you hit 8 reps on every set at 40 kg, try 42.5 kg"
- Separate layouts for weight days, light cardio days and rest days

### 🧺 Menu planner: build the week your way
- **Basket mode**: pick dishes from **91 easy recipes** with +/−; the app places each one on the best free day
- **"What's missing" filters** (fish, protein, calories, too much chicken, weekly limits) and hint labels such as *"adds fish"* or *"eggs will go over"*
- **Weekly check** with one-tap fixes for:
  - daily calories (±8%) and protein (≥ 140 g, or your own target if it is lower)
  - the same dish more than twice a week, or on back-to-back days
  - at least 2 fish meals and no single protein source over half the main meals
  - weekly caps for eggs, shrimp/squid, canned tuna and whey
- **10 simple add-ons** (boiled eggs, Greek yogurt, whey…) to top up a day
- **12 ready-made menu sets**, each kept under a ฿2,300 weekly budget

### 🛒 Shopping & meal prep
- Shopping list built from the actual menu, with pack counts, prices and a weekly budget
- Grouped by category; bought items sink to the bottom
- **Meal-prep guide**: daily meat bags (weigh once, grab a bag a day), where to store what, and a shopping-day checklist

### 👤 Profile
- **First-run setup**: enter your sex, age, height and weight once and every target is yours. Skip it to look around with a sample profile
- Body numbers up front: weight, body fat %, streak and today's targets
- Weight log with trend chart, an 8-week adherence grid, and personal records per lift

---

## 🧮 How the targets are calculated

| | |
| --- | --- |
| **BMR** | Katch-McArdle from fat-free mass when body fat % is known (e.g. from an InBody scan), otherwise Mifflin-St Jeor |
| **Daily calories** | BMR × activity factor for the day type (weights 1.5 · cardio 1.45 · rest 1.3) minus ~370 kcal, never below your BMR or 1,200 kcal |
| **Protein** | 2.0 g per kg of body weight |
| **Fat** | 0.8 g per kg; carbs fill the rest |
| **Recipe macros** | Computed from ingredient grams (USDA FoodData Central values, raw meat weight, cooked rice weight) |

Update your weight in the profile and the targets follow. Re-enter body fat % after each new scan.

**Good to know**

- Recipe portions are fixed. The ready-made menu sets come to roughly 1,600 kcal on rest days and 1,900 kcal on weight days. If your targets are far from that, the weekly check flags the days that are off and suggests swaps or add-ons.
- The targets are estimates for healthy adults, not medical advice. Talk to a doctor or dietitian first if you are pregnant or have a health condition.

---

## 🚀 Getting started

You need [Bun](https://bun.sh) 1.3 or newer.

```bash
git clone https://github.com/Notties/weekly-routine-app.git
cd weekly-routine-app
bun install
bun run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `bun run dev` | Start the dev server |
| `bun run test` | Run unit tests for the logic in `src/lib` |
| `bun run lint` | Lint with ESLint |
| `bun run typecheck` | Type-check with TypeScript |
| `bun run build` | Production build |
| `bun run start` | Serve the production build |

**Deploying your own copy:** on Vercel, import your fork and it works as is. Elsewhere, set `SITE_URL` to your public address so link previews and the sitemap point to the right place. Site name and description live in `src/lib/site.ts`.

> 🔒 **No account, no server, no database.** Everything you log is stored in your browser's `localStorage`. Clearing site data starts fresh, and nothing syncs between devices.

---

## ✏️ Make it yours

Your own numbers go in the app, not in the code. To change the content itself, fork the repo and edit the plain TypeScript files under `src/data/`:

| File | Contents |
| --- | --- |
| `profile.ts` | Sample profile, used until someone fills in their own |
| `week.ts` | The 7-day plan: exercises, sets, reps, rest, meal slots, sleep |
| `recipes.ts` | Recipe library: ingredients with grams, steps, benefits, tags |
| `ingredients.ts` | Ingredient catalog: price, pack size, macros per 100 g, storage |
| `menu-sets.ts` | Ready-made weekly menu sets |
| `addons.ts` | Quick add-ons for topping up a day |
| `workout-guide.ts` | Form cues per exercise and progression tips |
| `prep-guide.ts` | Shopping-day checklist, kitchen routine, food safety |
| `tips.ts` | Water target and tips |

Adding an exercise to `week.ts`:

```ts
{ name: "Lat Pulldown", muscle: "lats, upper back", sets: 4, reps: "10–12", rest: "90 วิ" }
```

Adding a recipe to `recipes.ts` (macros are calculated for you):

```ts
{
  id: "ln-my-dish",
  emoji: "🍛",
  name: "My dish",
  slot: "lunch",
  equipment: ["กระทะไฟฟ้า"],
  ingredients: [
    { name: "อกไก่", grams: 180 },
    { name: "ข้าวหอมมะลิ", grams: 160 },
  ],
  steps: ["…"],
  benefit: "…",
  tags: ["โปรตีนสูง"],
}
```

Ingredient names must match `ingredients.ts`; the tests check this.

---

## 🗂️ Project structure

```text
src/
├── app/                 # Next.js app router, layout, design tokens (globals.css)
├── data/                # ✏️ All editable content
├── lib/                 # Pure logic + tests: planner, nutrition, timeline,
│                        #   shopping, prep, tracking, workout, store (localStorage)
├── hooks/               # useToday, useNowMinutes (live clock)
└── components/
    ├── ui/              # Design-system primitives on Radix (Button, Sheet, Tabs…)
    ├── views/           # Pages: routine, meals, workout, menu, shopping, prep, profile
    └── *.tsx            # App pieces: meal/exercise cards, swap sheet, rings, chips…
```

---

## 🛠️ Tech stack

| | |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router) · React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4 with design tokens |
| UI | Radix UI primitives · [reicon](https://www.npmjs.com/package/reicon-react) icons · Sonner toasts |
| State | Zustand, persisted to `localStorage` |
| Runtime & tests | Bun |
| Fonts | Inter (Latin) + IBM Plex Sans Thai |

---

## 🤝 Contributing

Bug reports, recipes and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License

[MIT](LICENSE)

---

<div align="center">
<sub>Eat well, lift well, sleep well 💙</sub>
</div>
