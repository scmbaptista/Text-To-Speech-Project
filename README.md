# Vocalize — Text-to-Speech App

A browser app that converts typed text into spoken audio using the **Web Speech API**. Built with **JavaScript, HTML and CSS**, with no external dependencies and no server required — just open `index.html` in a browser.

## Table of contents

1. [Overview](#overview)
2. [Features](#features)
3. [How to use](#how-to-use)
4. [Project structure](#project-structure)
5. [How it was implemented](#how-it-was-implemented)
6. [Browser compatibility](#browser-compatibility)
7. [What to document on your resume](#what-to-document-on-your-resume)

## Overview

**What it is:** a browser app that converts typed text into spoken audio using the Web Speech API.

**Why build it:** it shows practical use of browser APIs, UI design, and client-side scripting.

## Features

- **Text input area** — field to type or paste text, with a character counter and a clear button.
- **Voice selection** — lists all voices installed in the browser/OS; English voices appear first.
- **Adjustable controls** — speed (0.5× to 2×), pitch (0 to 2) and volume (0 to 100%), with the current value always visible.
- **Playback controls** — **Listen**, **Pause/Resume** and **Stop** buttons, enabled/disabled according to the playback state.
- **Visual feedback:**
  - status indicator ("Speaking…", "Paused", "Reading finished") with a pulsing dot and an animated equalizer;
  - "Now reading" panel that highlights the current word in real time and auto-scrolls to follow along.
- **Persistent preferences** — voice, speed, pitch, volume and the last text are stored in `localStorage` and restored when the app is reopened.
- **Keyboard shortcut** — `Ctrl` + `Enter` (or `Cmd` + `Enter` on Mac) starts playback.
- **Responsive design** — works on mobile, tablet and desktop.

## How to use

1. Open the `index.html` file in a modern browser (Chrome or Edge recommended).
2. Type or paste text into the text area.
3. Pick a voice and adjust speed, pitch and volume to your liking.
4. Click **▶ Listen** (or press `Ctrl`/`Cmd` + `Enter`).
5. Use **⏸ Pause** to pause temporarily and **⏹ Stop** to end the reading.

> Note: the available voices depend on the browser and operating system. On first use, some voices may take a few seconds to load.

## Project structure

```
vocalize/
├── index.html   # Structure (HTML), styles (CSS) and logic (JavaScript) in a single file
└── README.md    # This documentation
```

There is no build process, no npm dependencies and no backend: speech synthesis is performed entirely by the browser.

## How it was implemented

- **HTML** for the structure and **CSS** for a clean, responsive layout (dark theme, flexible grids, CSS animations for the status indicator).
- **JavaScript** with the `SpeechSynthesis` and `SpeechSynthesisUtterance` objects to generate speech:
  - `speechSynthesis.getVoices()` + the `voiceschanged` event to list voices (including asynchronous loading);
  - the utterance's `rate`, `pitch` and `volume` properties bound to the sliders;
  - the `onboundary` event (with `charIndex`) to highlight the current word in the reading panel;
  - the `onend` / `onerror` events to handle playback completion and errors;
  - `speechSynthesis.pause()` / `resume()` / `cancel()` for the playback controls.
- **Event handlers** on every control (buttons, sliders, dropdown, textarea, keyboard shortcut).
- **`localStorage`** to save and restore user preferences between sessions.

## Browser compatibility

| Browser | Support |
|---|---|
| Chrome / Edge | ✔ Full (recommended) |
| Firefox | ✔ Supported (word-by-word highlighting may vary) |
| Safari | ✔ Supported |
| Older browsers without the Web Speech API | ✘ The app detects this and shows a warning |

## What to document on your resume

> "Built a browser-based text-to-speech app using JavaScript and the Web Speech API; features include voice selection, rate/pitch control, and persistent user settings."
