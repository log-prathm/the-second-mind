# The Second Mind

A living, cinematic documentary of artificial intelligence. Created by Prathmesh Sanjay Lagdive.

Walk through AI's history, discoveries, winters, breakthroughs, public reactions, and documented encounters. The archive distinguishes observed behavior from interpretations and links readers to historical records and research.

## Run locally

No build step or package installation is required. Serve the repository with a static HTTP server:

```bash
python3 -m http.server 8000
```

Open http://localhost:8000 on your browser. Desktop and mobile layouts are supported.

## Explore

- Scroll to travel through seven chapters and sixteen records.
- Tap the unlabelled timeline to jump between chapters. Return to the first tick for settings and the searchable archive.
- Select words in the Transformer exhibit to explore illustrative attention weights.
- Resume the previous journey through Settings.

## Sound

The public edition ships without recordings. Open Settings from the prologue and choose audio files you have permission to use. The background track loops; optional race and closing themes temporarily replace it, then the loop resumes. Browser autoplay rules require an interaction. Selected files stay in the browser session and are not uploaded. They need to be selected again after a reload.

## Structure

- `index.html` — documentary shell and controls
- `film.css` — responsive layouts, visual themes and transitions
- `film.js` — navigation, audio, archive search and visualization
- `records.js` — chapter records, contributors and source links
- `mind.webp`, `scenes.webp` — generated documentary illustrations

## Contributing

Contributions to historical records, visual storytelling, accessibility and factual corrections are welcome. Include primary sources wherever possible, specify dates and attribution, and distinguish observed behavior, controlled simulations and interpretation. Illustrations must be identified as such when they are illustrative. Avoid committing copyrighted third-party recordings or other assets without redistribution rights.

## License

The original project code and documentation are available under the [MIT License](LICENSE). The illustrations were generated for the project and are included as project assets to the extent rights permit. External sources and third-party material remain subject to their respective rights and licenses. No third-party music is included.
