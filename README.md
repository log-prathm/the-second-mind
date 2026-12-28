# The Second Mind — Reading edition

Clone the repository or download and extract the ZIP archive and open index.html in a modern browser. All stories, artwork, source notes and instrumental tracks are stored here. No server or network connection is required. If your phone's file viewer blocks scripts, serve the extracted folder with python3 -m http.server 8000 and open http://localhost:8000 in a browser on that device.

The Archive opens a shelf of 16 volumes, with 51 chronological entries and 36 source notes. Select a cover and expand any source note for its citation and a description of the underlying evidence. Use the archive heading to return to your shelf. The leftmost timeline mark returns to the prologue.

## Editorial method

The chronology uses the precision supported by each source. A paper's publication date, a product launch, an experiment and a later recollection can fall on different dates. A simulation describes a test scenario. Its characters are fictional. The research notes are editorial summaries, not full copies of the cited works.

The original references are in events.json. The offline browser loads a matching copy through evidence.js. After editing the JSON, run python3 prepare.py to refresh that copy. Keep event IDs consistent with records.js. Both JavaScript and editorial content must be reviewed before distribution, since the renderer treats them as trusted HTML.

## Sound and images

Three original AI-generated instrumental cues loop quietly after interaction. Curiosity accompanies the opening and origins, Uncertainty accompanies the winters and encounters, and Discovery accompanies breakthroughs and the race. The opening theme returns for the epilogue. The settings icon on the opening screen controls volume and playback. Illustrations are generated interpretations.

The software is distributed under the MIT License. Third-party works referenced in source notes remain with their respective owners.

## Hosted edition

The private review site and this repository use the same documentary files.

## Contributing

Provide sources for new or corrected historical claims. Distinguish documented observations from interpretation, and identify generated illustrations. Keep third-party recordings out of the repository.
