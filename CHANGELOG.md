# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-02

First release.

### Added

- Agent skill `recipe-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing amounts and steps, writes a JSON file, validates it, shows theme previews and renders the card.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Print-ready HTML for a 4×6 in card (front and back), A5, A4 and US Letter. The type shrinks to fit.
- Cookbook mode: many recipes in one booklet with a cover, contents, page numbers and notes pages to a multiple of 4.
- Scaling with exact fractions (`--servings`, `scaleTo`), and metric and US conversion (`--units`) that never converts between weight and volume. The rules and the table are in `references/units.md`.
- Timing totals, oven temperatures in °C or °F, and nutrition only when the user gives it.
- Five themes: `farmhouse`, `minimal`, `grandma`, `seventies` and `washoku`.
- Printed labels in English, Portuguese, Spanish, French, Italian, German, Arabic and Japanese. Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Six fictional example recipes and a family cookbook.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/recipe-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/recipe-md/releases/tag/v0.1.0
