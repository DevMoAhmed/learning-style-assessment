# React + TypeScript + Vite

## German practice app (`/german/`)

Mohamed's own work-German trainer (A1 → B1), built on a new shared engine that
the English app will move to later.

- `public/engine/` — shared, language-neutral: `store.js` (per-user local + Firestore
  sync, one doc per item), `srs.js` (spaced repetition), `grade.js` (German-aware
  answer checking), `speech.js` (TTS, speech recognition, recorder), `util.js`.
- `public/german/` — the app (`index.html`, `app.js`) and its content in `data/`.
- Firestore: needs the rule in [`firestore-rules-learn.md`](firestore-rules-learn.md).
- Open locally: `npm run dev`, then http://localhost:5173/german/

## Teaching plan (Mohammed · A2 → B1)

A bilingual **English / العربية** 6-month teaching plan built from the learner's
learning-style assessment results lives at [`public/teaching-plan.html`](public/teaching-plan.html).
It is a standalone page (no build step) with a language toggle and full RTL support.

- Open locally: `public/teaching-plan.html` in any browser.
- Live on GitHub Pages: `https://devmoahmed.github.io/learning-style-assessment/teaching-plan.html`

### Deployment

The site auto-deploys from `main` via GitHub Actions (`.github/workflows/deploy.yml`)
on every push. No `gh-pages` branch and no manual deploy step. Set **Settings → Pages
→ Source** to **GitHub Actions** once.

It covers the 6-month timeline, the weekly A–B–C session templates, the daily
homework menu, an Arabic-speaker error checklist, a speaking-anxiety toolkit,
progress checkpoints, and a directory of free resources.

---

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
