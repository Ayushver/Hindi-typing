# Hindi Typing — Remington

An Angular standalone application for learning and practising Hindi typing.

## Run locally

```bash
npm install
npm start
```

## Build

```bash
npm run build
```

## Keyboard layout configuration

The keyboard data is centralised in `src/app/app.component.ts` as `REMINGTON_KEYS`. The exact Hindi character mapping and finger assignments must be filled from the Remington keyboard chart supplied for this project. Do not substitute Kruti Dev 010 or InScript mappings.

## Current starter scope

- Responsive Hindi typing practice interface
- Lesson selection and passage practice
- Basic WPM and accuracy metrics
- Browser-local lesson completion progress
- Data-driven keyboard mapping placeholder

This is the first project foundation. The full course, verified Remington mapping, detailed keyboard rows, animated finger guidance, tests and expanded progress tracking are subsequent implementation steps.
