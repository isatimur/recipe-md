---
name: recipe-md
description: Turn a recipe someone tells you into a print-ready recipe card (4×6 in, A5, A4 or US Letter) or a family cookbook booklet with a cover, contents and page numbers, as one HTML file the user prints or saves as PDF. Scales servings with exact fractions and converts metric and US measures. Use when the user wants to write down, print, share, scale or convert a recipe, make a recipe card, or collect family recipes into a cookbook.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/recipe-md/
  repository: https://github.com/isatimur/recipe-md
---

# recipe-md

Turn the recipe the user tells you into a card or a cookbook. The output is one HTML file. The user opens it and prints it, or saves it as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/recipe-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/recipe-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/recipe-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/recipe-md.mjs`.

## Rules

- **Never invent the recipe.** Use only the amounts, times, temperatures and steps the user gives. When an amount is missing, ask. "A pinch" or "to taste" is fine: put the words in `note` and leave out `quantity`.
- **Never invent nutrition.** Add `nutrition` only when the user gives the figures. Do not estimate calories.
- **Never convert weight to volume or volume to weight.** A cup of flour stays a cup. The engine follows this rule; do not work around it by rewriting amounts.
- **Keep the user's words and language.** Tidy the steps into short sentences. Keep family names, dish names and their spelling. Write the card in the user's language and set `lang`, so labels such as "Ingredients" match and Arabic, Hebrew, Persian and Urdu read right to left.
- **Keep the user's files.** Do not overwrite or delete their notes or JSON.

## Workflow

### 1. Collect the recipe

Ask in one message for what you do not have yet: the dish name, how many it serves, the ingredients with amounts, and the steps. Optional: a line or two about the dish (`intro`), who it comes from (`source`), prep and cook times, oven temperature, tips. Ask for the size only if the user cares: a 4×6 in index card, A5 (default), A4 or US Letter.

If the user says "no questions", take the defaults: theme `farmhouse`, paper `a5`, amounts as written. Say which defaults you took.

### 2. Write the JSON

Write `<dish>.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```json
{
  "title": "Nani Kamala's Dal Tadka",
  "category": "Everyday · Lucknow",
  "intro": "Nani cooked dal every single day and never measured the spices.",
  "servings": 4,
  "times": { "prep": 10, "cook": 40 },
  "ingredients": [
    { "section": "Dal", "items": [
      { "quantity": 1, "unit": "cup", "item": "toor dal", "note": "rinsed" },
      { "quantity": "1/2", "unit": "tsp", "item": "ground turmeric" }
    ] },
    { "section": "Tadka", "items": [
      { "quantity": 2, "unit": "tbsp", "item": "ghee" },
      { "quantity": "2-3", "item": "dried red chillies" }
    ] }
  ],
  "method": ["Simmer the dal for 30 minutes.", "Pour the sizzling tadka over the dal."],
  "source": "From Kamala Srivastava, Lucknow",
  "lang": "en"
}
```

- Write amounts as the cook said them: `2`, `1.5`, `"1 1/2"`, `"¾"`, or a range `"2-3"`.
- Use a known unit (g, kg, ml, l, tsp, tbsp, cup, oz, lb, stick, fl oz, pint, quart, cm, in) when there is one. Any other word (clove, can, bunch) is fine; it scales but never converts.
- Group ingredients and steps with `section` when the recipe has parts (dough, filling).

### 3. Validate

```bash
node "ENGINE" validate dish.json
```

Fix every error and run it again. Read the warnings too: a long recipe shrinks the type to fit the card.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render three themes side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview dish.json --themes farmhouse,grandma,washoku --out dish-previews.html
```

`--themes all` shows all five. Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render and open

```bash
node "ENGINE" render dish.json --theme grandma --paper 4x6 --out dish.html
```

- `--servings 8` scales to 8 servings with exact fractions: ⅓ cup for 4 becomes ⅔ cup for 8.
- `--units metric` or `--units us` converts amounts. The rules and the table are in [references/units.md](references/units.md). The card says when it converted or rounded.
- The 4×6 in card prints on two pages: the front holds the ingredients, the back holds the method.

Open `dish.html`. To print: margins "None", "Background graphics" on, scale 100%.

`node "ENGINE" pdf dish.html --out dish.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

### A family cookbook

Collect each recipe in its own JSON file, then write `cookbook.json`:

```json
{
  "title": "Around Our Table",
  "subtitle": "Recipes from six kitchens",
  "by": "The Moreira-Haddad family",
  "intro": "We kept each recipe in its own language.",
  "recipes": ["arroz-doce.json", "maqluba.json", "dal-tadka.json"],
  "theme": "farmhouse",
  "paper": "a5"
}
```

Paths are relative to the cookbook file. `render` prints a cover, a contents page with page numbers, one page per recipe, and ruled notes pages up to a multiple of 4, so the booklet folds. Set `"pad": false` to skip the notes pages. To scale a recipe in a cookbook, set `scaleTo` in that recipe's file.

## Report back

Tell the user the output path, the theme, the paper, the page count, and any warnings. If the card converted or scaled amounts, say so. Keep it short.

## Troubleshooting

- **Type looks small.** The recipe is long, so the type shrank to fit. Use `--paper a5` or `a4`, or shorten the intro.
- **An amount did not convert.** No kitchen measure was close enough, or the unit is a word the engine does not know. This is on purpose. See [references/units.md](references/units.md).
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.

## Related skills

When the job grows past recipe-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/recipe-md.

- `mealplan-md`, when the recipes feed into a weekly meal plan and shopping list: `/plugin install mealplan-md@artifacts`
- `nutrition-md`, when a recipe needs a nutrition facts label: `/plugin install nutrition-md@artifacts`
- `label-md`, when the food goes into jars that need labels: `/plugin install label-md@artifacts`
