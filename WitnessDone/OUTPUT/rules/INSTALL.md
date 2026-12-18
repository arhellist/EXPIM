# Установка правил Witness Done — EXPIM

Уже создано (шаги 00 + 02):

- `PROJECT_ROOT/AGENTS.md`
- `.cursorrules`, `CLAUDE.md`, `GEMINI.md`, адаптеры IDE
- `WitnessDone/OUTPUT/docs/design-notes.md`

Шаг 08 добавит: `.eslintrc.js`, `eslint-plugin-local-rules/`.

Обновление правил:

```bash
node WitnessDone/SEED/sp-tools/sp.mjs rules --sync --root . --factory WitnessDone
```