# Recipe JSON

One recipe is one JSON object. A cookbook is one JSON object that lists recipes. The JSON Schema for both is in [../schema.json](../schema.json). Any field not listed here is an error.

## Recipe

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `title` | yes | text | 120 | The dish name. |
| `servings` | yes | whole number | 1 to 500 | How many the amounts as written serve or make. |
| `ingredients` | yes | list | 80 ingredients | Ingredients, or groups of them. See below. |
| `method` | yes | list | 40 steps | Steps, or groups of steps. See below. |
| `subtitle` | no | text | 160 | One line under the title. |
| `category` | no | text | 60 | A short label above the title: "Dessert · Lisbon". |
| `intro` | no | text | 900 | A few lines about the dish or the cook. A blank line starts a paragraph. |
| `yields` | no | text | 40 | What the count counts when it is not people: "pierogi" prints "Makes 48 pierogi". |
| `scaleTo` | no | whole number | 1 to 500 | Print the recipe scaled to this many. `--servings` overrides it. |
| `times` | no | object | | Minutes: `{"prep": 20, "cook": 45, "rest": 10}`. With two or more, the card prints the total. |
| `oven` | no | object | | `{"temp": 180, "unit": "C", "fan": true}`. `unit` is `C` or `F`. |
| `tips` | no | list of text | 10 × 300 | Short tips. |
| `source` | no | text | 200 | Who the recipe comes from. |
| `nutrition` | no | object | 16 rows | Only figures the user gives. See below. |
| `lang` | no | language tag | | Default `en`. Picks the printed labels; `ar`, `he`, `fa`, `ur` read right to left. |
| `labels` | no | object | 120 each | Override a printed label: `{"method": "Steps"}`. |
| `theme` | no | theme id | | `farmhouse` (default), `minimal`, `grandma`, `seventies`, `washoku`. See [themes.md](themes.md). |
| `paper` | no | paper id | | `a5` (default), `4x6`, `a4`, `letter`. |
| `units` | no | | | `as-written` (default), `metric` or `us`. See [units.md](units.md). |
| `$schema` | no | URL | | Lets editors check the file. |

Limits count characters, so an emoji or a Japanese character counts as one.

### Ingredients

Each ingredient is an object:

| Field | Required | What it holds |
| --- | --- | --- |
| `item` | yes | What it is: "plain flour". 120 characters. |
| `quantity` | no | `2`, `1.5`, `"1 1/2"`, `"¾"`, `"0,25"` or a range `"2-3"`. |
| `unit` | no | Needs a `quantity`. A known unit converts; any other word only scales. 24 characters. |
| `note` | no | Printed after the item: "finely chopped". 120 characters. |

For "salt, to taste", leave out `quantity` and `unit`: `{"item": "salt", "note": "to taste"}`.

To group ingredients, use `{"section": "Dough", "items": [ ... ]}`. Plain ingredients and groups can mix.

### Method

Each step is a string. To group steps, use `{"section": "Filling", "steps": [ ... ]}`. The numbers run on across groups.

### Nutrition

```json
"nutrition": { "per": "serving", "values": [ { "label": "Energy", "value": "270 kcal" } ] }
```

The engine prints the figures exactly as given. It never computes or scales them. When the recipe is scaled and `per` is not a serving, `validate` warns.

## Cookbook

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `title` | yes | text | 120 | The book title, on the cover and in every folio. |
| `recipes` | yes | list | 80 | Recipe objects, or paths to recipe `.json` files, relative to the cookbook file. |
| `subtitle` | no | text | 160 | On the cover. |
| `by` | no | text | 120 | Who made the book. |
| `intro` | no | text | 1200 | Printed above the contents. |
| `pad` | no | true or false | | Default true: add ruled notes pages so the page count is a multiple of 4. |
| `theme`, `lang`, `labels`, `units` | no | | | As for a recipe. They apply to the whole book; each recipe keeps its own `lang`. |
| `paper` | no | | | `a5` (default), `a4` or `letter`. The 4×6 card is too small for a book. |

## Escaping

All text is escaped. HTML in any field shows as text; it never runs.
