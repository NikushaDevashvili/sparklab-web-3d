# Elephant Lab (SparkLab) — 3D science experiments

An interactive 3D science lab for school kids: 97 experiments in chemistry, physics, biology and maths, hosted by a little elephant. Built with plain ES modules and three.js. There is no build step.

## Run it

The app loads ES modules, so open it through a small web server. Double-clicking `index.html` won't work.

```
python3 -m http.server 8000
```

Then open http://localhost:8000. It needs an internet connection, because three.js, n8ao and the fonts load from a CDN.

## What's where

- `index.html`, `start.js`, `app.js`: the page, the start screen and the app shell
- `labs/`: one file per experiment (`*-lab.js`), plus science notes (`*-chem.js`, `*-physics.js`, `*-biology.js`). `labs/list.js` is the list of all experiments
- `core/`: shared 3D scenes, props, effects and helpers
- `lang/`: Georgian text (`ka.js`, `ka-home.js`)
- `assets/`: pictures, models, fonts (see `assets/ka-font-license.txt`)
