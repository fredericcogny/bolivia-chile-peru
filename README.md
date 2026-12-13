# Across the High Andes — July 2027 Family Expedition

An interactive travel-magazine atlas and family pitch app for a **25-day South America expedition across Chile, Bolivia, and Peru** (July 7 – July 31, 2027 · 2 Adults & 3 Teen Daughters).

## Repository Structure

```text
bolivia-chile-peru/
├── trip/                         # Human-readable Markdown single source of truth
│   ├── overview.md               # Trip metadata, travelers & "4 Planets" family pitch
│   ├── budget.md                 # Itemized EUR budget + interactive upgrade toggles
│   ├── stops/                    # 8 destination chapters (01-santiago.md → 08-cusco.md)
│   └── logistics/                # flights.md, hotels.md, transport.md, restaurants.md, packing-and-prep.md
├── app/                          # Vite + React + TypeScript + Leaflet + Vanilla CSS editorial app
├── tests/                        # Markdown data-integrity tests + React UI tests (Vitest)
└── .github/workflows/deploy.yml  # Auto-test & deploy to GitHub Pages on every push to main
```

## Editing Trip Details

Every destination, day-by-day highlight, Wikimedia photograph, hotel option, restaurant, cultural essay, and budget figure lives in plain Markdown under `trip/`.

- Edit any file under `trip/` — the Vite dev server hot-reloads immediately, and pushing to `main` rebuilds and deploys the live site automatically.
- Run `npm --prefix app test` anytime to verify that all 25 dates remain contiguous, coordinates & photos are valid, and budget line items reconcile accurately.

## Local Development

```bash
npm --prefix app install
npm --prefix app run dev
```

## Running Tests & Production Build

```bash
npm --prefix app test
npm --prefix app run build
```

## Publishing on GitHub Pages

1. Push this repository to `main` on GitHub.
2. In your GitHub repo go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Your interactive trip atlas will automatically deploy to `https://fredericcogny.github.io/bolivia-chile-peru/`.
