# Contributing

Thanks for wanting to help! Bug reports, new recipes and code changes are all welcome, in Thai or English.

## Setup

You need [Bun](https://bun.sh) 1.3 or newer.

```bash
bun install
bun run dev        # http://localhost:3000
```

There are no environment variables, accounts or databases to set up.

## Before you open a pull request

```bash
bun run typecheck
bun run lint
bun run test
bun run build
```

CI runs the same four commands.

## Where things live

- **Content** (recipes, ingredients, workouts, menu sets) is plain TypeScript in `src/data/`. Most contributions only touch this folder.
- **Logic** is in `src/lib/` as pure functions, each with a test file next to it. Please add a test when you change behaviour.
- **UI** is in `src/components/`. Use the design tokens in `src/app/globals.css` instead of hard-coded colors.

## Adding a recipe

1. Add it to `src/data/recipes.ts` with a unique `id`.
2. Every ingredient name must exist in `src/data/ingredients.ts`. Meat is weighed raw, rice is weighed cooked.
3. Don't write calories or protein by hand. They are calculated from the ingredients.
4. Run `bun run test`. It tells you if an ingredient name is misspelled.

## Notes

- The app UI is in Thai. Keep new copy short and casual.
- Keep personal data out of commits. `src/data/profile.ts` is a made-up sample profile; enter your own numbers in the app instead.
- This project uses a recent Next.js version. If something looks unfamiliar, check the guides in `node_modules/next/dist/docs/`.
