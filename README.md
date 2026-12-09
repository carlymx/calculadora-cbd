# CBD Dosage Calculator

**Español:** [README_ES.md](README_ES.md)

An offline, single-file web app that estimates a **reference** CBD dose from body weight, route
of administration and severity, and turns it into a schedule you can read, copy, print or hand
to a pharmacist.

It is an educational tool, **not medical advice** and not a substitute for a doctor or a
pharmacist.

---

## What it does

- **Weight-based starting point.** A base range in mg/kg, adjusted by route (sublingual ×1.0,
  oral ×1.3, vaped ×0.25) and by declared severity. The big figure is the **daily total**; the
  per-dose split sits right below it.
- **Schedule, not just a number.** The goal you pick carries its own split (maintenance in 3
  doses, morning and night in 2, daytime focus in 2, night rest in 1).
- **Titration plan.** Where to start (50 %, 75 % or 100 % of the target for one week) and how
  to move up, with the one-week cadence attributed to its source.
- **Interaction check.** 18 drug groups from the French ANSM list (March 2025), with a visible
  risk counter even when the block is collapsed.
- **Product spectrum.** Full, broad or isolate: shown as a caveat about what the label does not
  tell you, never as a dose factor.
- **Concentrations per product.** Any list you like (`5, 10, 20`), with a per-profile default.
- **Profiles.** One per person, plus a point-of-sale mode that writes nothing, keeps its history
  in memory, and can print but not copy or download.
- **History.** Last 50 calculations per profile, deduplicated by input signature, replayable.
- **Export and print.** Plain-text plan you can copy or download, a designed printable sheet, and
  an optional information leaflet cloned from the in-app help.
- **Storage you control.** Everything lives in `localStorage` under a versioned document with a
  migration chain; export and import as JSON; delete everything from the settings panel.

Interface language is Spanish.

## Use it

- **Online:** <https://carlymx.github.io/calculadora-cbd/>
- **Offline:** download `calculadora_cbd.html` and double-click it. No server, no build, no
  network. It works from a USB stick or from `file://`.

`index.html` exists only to give GitHub Pages an entry point; it redirects to
`calculadora_cbd.html`.

## Tests

461 assertions with [jsdom](https://github.com/jsdom/jsdom): the HTML is loaded, its JavaScript
executed, and the result checked as a person would. No browser needed, no visual checks.

```bash
cd tests
npm install      # first time only
npm test
```

`node run.js ../calculadora_cbd.html` tests one specific file. What the tests cannot see
(layout, contrast, print preview) is listed in `referencias/proyecto/PRUEBA-MANUAL.md`.

## Layout

| Path | What it is |
|---|---|
| `calculadora_cbd.html` | The whole application: CSS and JavaScript included, no dependencies |
| `index.html` | Redirect for GitHub Pages |
| `PLAN.md` | Single context and roadmap document: architecture, conventions, decisions, phases, traps |
| `CHANGELOG.md` | One entry per version: what changed, why, with which sources, how it was verified |
| `tests/` | The assertion suite |
| `referencias/` | Supporting documentation (see below) |

`referencias/` holds the clinical guide used for the in-app text (`GUIA-CBD-2026.md`), a
comparison of six commercial CBD calculators, the reverse engineering of one of them with a
1000/1000 validation, and the product documents (data schema, dosing research, manual test
script, project review). It is background material, not part of the app.

## Sources

Every clinical constant in the code carries its source:

- **FSA / ACNFP-COT, October 2023** — acceptable daily intake 0.15 mg/kg/day; 70 mg/day as the
  lowest dose with observed interactions; no ADI for minors.
- **FDA, Epidiolex prescribing information (2018)** — starting 5 mg/kg/day, maintenance 10,
  maximum 20.
- **ANSM, March 2025** — official list of drug groups interacting with CBD.
- **Millar 2018 / Perucca & Bialer 2020 / Johnson 2024** — pharmacokinetics and routes.

Full references in `referencias/proyecto/INVESTIGACION-pauta-y-vias.md` and
`referencias/GUIA-CBD-2026.md`.

## Important notice

- This is an **educational calculator**. It does not diagnose, treat or prescribe, and it does
  not replace professional advice.
- The output is a **range**, deliberately conservative, built from published references. Real
  dose depends on the product's actual content, the person and the indication.
- **No health benefits are claimed anywhere**, in the app or in the printed material. This is
  deliberate: in Spain and the EU, presenting a CBD product with therapeutic claims is
  advertising of a medicine, and the tool is not one.
- The legal status of CBD varies by country and changes often. Check the current rules where you
  are.
- Do not use it to dose anyone under 18 (no ADI exists for minors) or pets, and check
  interactions with a pharmacist if you take any medication.

## License

MIT — see [`LICENSE`](LICENSE). You may use, modify and redistribute the code, including
commercially, as long as the copyright notice is kept. The clinical texts and the reference
material are under the same licence; the third-party material they cite (guidelines, product
data sheets, other calculators' code) keeps its own.
