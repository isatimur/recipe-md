# recipe-md

[![CI](https://github.com/isatimur/recipe-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/recipe-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/recipe-md)](https://github.com/isatimur/recipe-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-8a3b1f)](https://isatimur.github.io/recipe-md/)

Turn a recipe in your head into a card you can print, share or bind into a family cookbook.

![A Portuguese rice pudding recipe in the grandma theme: blue handwriting on a ruled index card with tape and a coffee ring](site/shots/grandma.jpg)

recipe-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/recipe-md/

## What it does

- Turns a recipe you tell your agent into a small JSON file, and the JSON into one print-ready HTML file.
- Prints a 4×6 in index card (front and back), an A5 card, or an A4 or US Letter page. The type fits the page.
- Binds many recipes into a cookbook: cover, contents, page numbers and notes pages, ready to fold.
- Scales servings with exact fractions: ⅓ cup for 4 is ⅔ cup for 8, never 0.67.
- Converts metric and US measures with a [documented table](skills/recipe-md/references/units.md). It never turns a cup of flour into grams by guess.
- Adds up prep, cook and rest times. Prints nutrition only when you give the figures.
- Ships five themes, each with its own type and layout. Prints Arabic right to left, and Japanese, Polish and Portuguese text as written.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/recipe-md
/plugin install recipe-md@recipe-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/recipe-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/recipe-md render dal.json --theme grandma --paper 4x6 --out dal.html
```

## Ask your agent

> Write down my nani's dal for a 4×6 card. One cup of toor dal, three cups of water, half a teaspoon of turmeric... Make it for eight people.

The skill will:

1. Ask for the amounts and steps it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show your recipe in three themes, so you can pick one.
5. Render the card and open it for you to print.

The skill never invents amounts, times or nutrition.

## Themes

| | |
| --- | --- |
| ![Farmhouse theme: an Arabic maqluba recipe in a letterpress frame](site/shots/farmhouse.jpg) **farmhouse**: letterpress, wood type, ochre ink | ![Minimal theme: a pierogi recipe with mono amounts and hairlines](site/shots/minimal.jpg) **minimal**: Swiss grid, mono amounts |
| ![Grandma theme: handwriting on a ruled card](site/shots/grandma.jpg) **grandma**: handwriting on a ruled card | ![Seventies theme: a cornbread recipe with harvest stripes](site/shots/seventies.jpg) **seventies**: soft serif, harvest stripes |
| ![Washoku theme: an oyakodon recipe on washi with a vermilion seal](site/shots/washoku.jpg) **washoku**: Mincho on washi, a vermilion seal | |

More in [skills/recipe-md/references/themes.md](skills/recipe-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/recipe-md.mjs <command>`.

```text
recipe-md validate <recipe.json | cookbook.json>
recipe-md render   <recipe.json | cookbook.json> [--theme id] [--paper 4x6|a5|a4|letter]
                   [--servings n] [--units as-written|metric|us] [--out recipe.html]
recipe-md preview  <recipe.json> [--themes a,b,c|all] [--out previews.html]
recipe-md pdf      <recipe.html> [--out recipe.pdf]    # only when Playwright is installed
recipe-md themes
```

The input format is in [skills/recipe-md/references/schema.md](skills/recipe-md/references/schema.md) and [schema/recipe-md.schema.json](schema/recipe-md.schema.json). The six recipes and the cookbook in [examples/](examples/) are fictional.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints to the right pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
