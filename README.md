# Irish Driving Test Practice

A mobile-first study site for the Irish Practical Driving Test. The app is a memorisation tool: it reveals the supplied answer after the learner clicks **Show Answer**, without scoring, marking, or judging typed responses.

## Install

```bash
pnpm install
```

## Run Locally

```bash
pnpm exec vinext dev
```

## Build

```bash
pnpm exec vinext build
```

## Data

Questions live in:

```text
src/data/questions.ts
```

The `Question` shape is:

```ts
type Question = {
  id: string;
  category: string;
  subcategory?: string;
  question: string;
  answer: string;
  image?: string;
  source: string;
};
```

## Images

Study assets are stored in:

```text
public/signs/
public/road-markings/
public/hand-signals/
public/bonnet/
public/controls/
```

Road sign images are cropped from the supplied source sheets. Do not redraw signs with CSS, SVG, emoji, or generated art.

## Add a Question

Add a new object to the relevant array in `src/data/questions.ts`. Use a unique `id`, keep the question and answer in English, and include `source`.

## Add a Road Sign

1. Add the image to `public/signs/` as `sign-###.webp`.
2. Add the answer to `roadSignAnswers` in `src/data/questions.ts`.
3. Confirm `signTopic()` assigns the correct subcategory.

## Add a Category

1. Extend the `CategoryId` union.
2. Add a category entry to `categories`.
3. Add route page(s) under `app/`.
4. Include the category in any filtering or dashboard logic if needed.

## Local State

The app uses `localStorage` for studied questions, favourites, review later, shuffle preference, first-use preference and continue studying.
