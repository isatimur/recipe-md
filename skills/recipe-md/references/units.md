# Units, scaling and conversion

The engine scales and converts amounts with exact numbers. This page lists every rule, so a cook can check any amount on the card.

## Scaling

- Amounts are exact fractions. Scaling multiplies by `wanted ÷ servings`.
- ⅓ cup for 4 people is exactly ⅔ cup for 8. It never becomes 0.67.
- Ranges scale at both ends: "2-3" chillies for 4 people print as "4–6" for 8.
- Fractions print as ½ ⅓ ⅔ ¼ ¾ ⅕ ⅖ ⅗ ⅘ ⅙ ⅚ ⅛ ⅜ ⅝ ⅞. A fraction with no glyph (such as 5/12) rounds to the nearest eighth and prints with "≈". The card then says so in its footer.
- Small US amounts read one size down, exactly: ¾ tbsp prints as 2¼ tsp, and ⅛ cup prints as 2 tbsp.
- Metric amounts print as decimals with kitchen rounding (see below).
- Times do not scale. A double batch still bakes for the time on the card; the cook checks it.
- Nutrition never scales. It prints exactly as the user gave it.

## The conversion rule

**Mass converts to mass. Volume converts to volume. Length converts to length. Never across.**

A cup of flour weighs 120 g to 150 g, depending on the flour and the cook. The engine does not guess. A cup stays a volume and becomes millilitres; grams stay a mass and become ounces.

- Spoons (tsp, tbsp) stay spoons in both systems.
- A unit the engine does not know (clove, pinch, can, bunch, "colher") is scaled, never converted.
- When a kitchen measure would be more than 10 % off the exact amount, the amount stays as written. The card prints a note: "Some amounts stay as written: no safe conversion."
- A converted card prints a note: "Amounts converted to metric and rounded" (or "to US measures").

## The table

| Unit | Words the engine reads | Kind | Exact size |
| --- | --- | --- | --- |
| g | gram, grams, gr | mass | 1 g |
| kg | kilogram, kilo | mass | 1000 g |
| oz | ounce, ounces | mass | 28.349523125 g |
| lb | pound, pounds, lbs | mass | 453.59237 g |
| stick (butter) | stick, sticks | mass | 113.3980925 g (¼ lb) |
| ml | millilitre, milliliter | volume | 1 ml |
| cl | centilitre | volume | 10 ml |
| dl | decilitre | volume | 100 ml |
| l | litre, liter, lt | volume | 1000 ml |
| tsp | teaspoon | volume (spoon) | 4.92892159375 ml |
| tbsp | tablespoon, tbs, tbl | volume (spoon) | 14.78676478125 ml (3 tsp) |
| cup | cup, cups | volume | 236.5882365 ml (US cup, 16 tbsp) |
| fl oz | fluid ounce, floz | volume | 29.5735295625 ml |
| pint | pint, pt | volume | 473.176473 ml (US pint) |
| quart | quart, qt | volume | 946.352946 ml (US quart) |
| mm | millimetre | length | 1 mm |
| cm | centimetre | length | 10 mm |
| in | inch, inches | length | 25.4 mm |

The US sizes are the US customary units. Imperial pints and cups differ; the engine does not use them.

## Rounding

To metric:

| Amount | Rounds to |
| --- | --- |
| under 10 g or ml | the nearest 0.5 |
| 10 to 49 | the nearest 1 |
| 50 to 499 | the nearest 5 |
| 500 to 999 | the nearest 10 |
| 1000 and up | kg or l, to the nearest 0.05 |
| lengths | the nearest 0.5 cm |

To US measures:

| Kind | Result |
| --- | --- |
| mass under 4 oz | oz, to the nearest ¼ |
| mass 4 to 15 oz | oz, to the nearest ½ |
| mass 16 oz and up | lb, to the nearest ¼ |
| volume ¼ cup and up | cups, to ¼ ⅓ ½ ⅔ ¾ |
| volume under ¼ cup | tbsp to the nearest ½, or tsp to the nearest ¼ |
| length | inches, to the nearest ¼ |

## Oven

Oven temperatures convert between °C and °F and round to the nearest 5 degrees: 425 °F prints as 220 °C. "fan" prints as given; the engine does not adjust for a fan oven.

## Times

The card prints prep, cook and rest times in hours and minutes. With two or more times it prints the total: prep + cook + rest.
