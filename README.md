# Codex 101

A Korean and English guide for people getting started with Codex.
Practical examples and links to official documentation help you start small and review the results.

- [Read the guide in English](https://swhan0329.github.io/codex-101/en/) · [한국어](https://swhan0329.github.io/codex-101/)
- [Explore use cases](https://swhan0329.github.io/codex-101/en/use-cases.html)
- [Daily checks and source history](DAILY_CHECKS.md)
- [Official documentation](https://learn.chatgpt.com/docs)
- [한국어 소개](README_KO.md)

## What you’ll find

- Getting started, projects, permissions, and reviewing results.
- Practical tasks with Korean and English prompts.
- Source-linked tips and guidance.

## Site files

- `index.html` contains the main guide.
- `use-cases.html` and `use-cases-data.js` contain the catalog and its data.
- `i18n.js` contains Korean and English interface and guide text.

## Updating the combined site

Share the root URL for Korean previews and `/codex-101/en/` for English previews. The language switch keeps the current section in the URL. The build script generates the static preview tags and both files under `en/` using `images/codex-101-ko.jpg` and `images/codex-101-en.jpg` (1200 × 630).

The guide, 15 practice lessons and the case catalog share the same reader and support both languages. The original chapter URLs, including `#s7`, still work. Use `#practice`, `#lab10` and `use-cases.html#daily-work-brief` to test direct entry.

Edit guide chapters in the Korean HTML fallback in `index.html` and the two languages in `i18n.js`. Edit lesson text in `learning/course.js`, screenshot locations in `learning/screens.json`, and the interface in `learning/reader.js` and `learning/theme.css`. Run `python3 scripts/build-learning.py` with Node.js and Beautiful Soup 4 available to regenerate `learning/guide.js`, the static case summaries and asset versions. Check both entry files before publishing.

No license is specified for this repository.

## Contributing

[Suggest a correction or example](https://github.com/swhan0329/codex-101/issues).
Keep Korean and English aligned, check original sources, and follow [AGENTS.md](AGENTS.md).
