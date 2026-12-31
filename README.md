# The Second Mind — Reading edition

Clone the repository or download and extract the ZIP archive and open index.html in a modern browser. All editorial stories, data tables, original artwork, source notes and instrumental tracks are stored here. Selected licensed original proof documents are bundled in proofs/. Other linked third-party evidence and media require internet access. The documentary itself works without a server or network connection. If your phone's file viewer blocks scripts, serve the extracted folder with python3 -m http.server 8000 and open http://localhost:8000 in a browser on that device.

The Archive opens a shelf of 41 volumes, with 155 chronological entries and 108 source notes. Select a cover and expand any source note for its citation and a description of the underlying evidence. Use the archive heading to return to your shelf. The magnifying-glass control reveals search, chapter filtering and sorting by date or title. Press / (or Ctrl/Cmd+F) while viewing the shelf to open it. Search includes theorem names, researchers, mathematical fields, source notes and verification status. The leftmost timeline mark returns to the prologue.

## Living archive

Five Living Archive volumes document Andon FM, Emergence World’s April 2026 simulated town, Google Research’s lab-in-the-loop work, the EIM-1 incident and Make Me a Million-Bench. The developing claims in constantterm/gln are now in the Mathematics chapter. The archive stores the editorial chronology, numerical snapshots, interpretation, uncertainty, and 24 selected media/evidence locators (including 12 in the EIM-1 volume). The publisher's full article, images, videos and songs are not redistributed. Source URLs are citations, not bundled media. The Emergence World volume preserves its chronology, recorded measurements and artifact descriptions locally, and links to the original noncommercial research dataset rather than redistributing it.

Open `index.html?view=books&volume=the-wedding-at-the-lake` to go directly to the EIM-1 book when served over HTTP. All books and tables function offline. Dashboard and verification figures are dated snapshots rather than live values. The anonymous proof record explicitly distinguishes claims, checker results and pending mathematical review.

## Mathematics archive

Twenty volumes follow the development of AI-assisted mathematical discovery from DeepMind’s 2021 research to the December 2026 formal proof claims. Each records the mathematical statement, proof approach, AI contribution, chronology, status of verification, sources and unresolved issues. The archive distinguishes reported proof claims, independent formal checking, mathematical scrutiny and prize recognition.

The `proofs/` directory contains six complete, unmodified PDF manuscripts (1,270 pages): abc, Schanuel, the BSD rank conjecture, ETH, local smoothing, and the extended Riemann hypothesis for Dedekind zeta functions. It also contains the exact anonymous Langlands formal challenge file, not the full proof library. These Apache-2.0 files are accessible from their books offline. `proofs/manifest.json` records their source paths, exact Git blob hashes, sizes and license files; the original license texts are included. The extensive Lean libraries, later strong BSD manuscripts and remaining original proofs are referenced through their source notes, not fully mirrored. Status snapshots are as of 30 December 2026.

## Editorial method

The chronology uses the precision supported by each source. A paper's publication date, a product launch, an experiment and a later recollection can fall on different dates. A simulation describes a test scenario. Its characters are fictional. The research notes are editorial summaries, not full copies of the cited works.

The original references are in events.json. The offline browser loads a matching copy through evidence.js. After editing the JSON, run python3 prepare.py to refresh that copy. Keep event IDs consistent with records.js. Both JavaScript and editorial content must be reviewed before distribution, since the renderer treats them as trusted HTML.

## Sound and images

Ten original AI-generated instrumental cues, totaling 6 minutes 57 seconds, are bundled in `soundtrack/` as gapless-encoded MP3s. Each loop was crossfaded at a matched musical boundary, leveled for background reading, and checked for clipping and seam discontinuities. `soundtrack.js` maps story IDs, story types, and chapters to the themes. New stories inherit a chapter or type-based cue by default; set an optional `soundtrack` field on an entry to select a particular cue. The player starts after the first interaction, crossfades between themes in 2.4 seconds, and retains the track while the reader stays in the same mood. The Settings dialog supports adaptive mode, a fixed theme, volume, and mute; preferences are stored locally. Over HTTP, Web Audio provides gapless playback with a small decoded-audio cache. Direct `file:` use falls back to looping HTML audio and crossfading between players; exact gapless playback depends on the browser. The previous three tracks remain available in the repository as legacy assets. Illustrations are generated interpretations.

The software is distributed under the MIT License. The preserved manuscripts and Lean challenge retain their original Apache-2.0 licenses. Other third-party works referenced in source notes remain with their respective owners.

## Hosted edition

The private review site and this repository use the same documentary files.

## Contributing

Provide sources for new or corrected historical claims. Distinguish documented observations from interpretation, and identify generated illustrations. Keep third-party recordings out of the repository.
