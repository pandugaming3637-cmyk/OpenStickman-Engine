# OpenStickman Engine

Study a running pose, a moving shadow or a hand reaching for a key in a vertical 2D scene. Both demos run locally using JavaScript and Canvas. Each exercise lasts four seconds.

![A panic run and a moving light rendered side by side](preview.gif)

## Start in a browser

Download the project using **Code → Download ZIP** and extract it. Open **Character.html** or **Stage.html** in a recent Chrome or Edge browser. On Windows, double-click **Start.cmd** to open the character demo in your default browser. No installation, account or API key is needed.

| Demo | Exercises | Try this |
| --- | ---: | --- |
| Character | 14 | Choose Panic run, pause, then step through the foot contacts. |
| Stage | 10 | Choose Hinged door & handle and scrub slowly to check wrist alignment. |

Use the link above the controls to switch labs. Each frame step advances 1/30 second. The canvas is 720 × 1280. The demos are silent and use scripted poses and lighting. This edition excludes story generation, speech synthesis and MP4 export.

## Edit a motion

1. Open `src/lab.js` or `src/environment-lab.js`. Find the exercise by its on-screen title in the clips array.
2. Change a pose or timing parameter. Shared drawing and motion functions live in `src/core/`.
3. From the project folder run `python build.py` with Python 3.9+ and reopen the offline pages. The builder embeds local modules in each HTML file. Direct edits to the two generated pages will be overwritten.

For live development run `python -m http.server 8000 --bind 127.0.0.1` and open [Character](http://127.0.0.1:8000/lab.html) or [Stage](http://127.0.0.1:8000/environment-lab.html). Refresh after editing.

## Checks and feedback

With Node.js 20+ installed, run `npm test` to check wrist limits, mirrored hands, parallax, shadows and object targets. No npm install step is needed. For a visual check, pause a demo and enter `window.renderLab(0, 1.5)` in the browser console to draw the first clip at 1.5 seconds.

Report issues with the demo name, exercise, timestamp, browser and expected movement. A screenshot helps with pose problems.

## Scope and licensing

This preview packages the character and environment labs from the Enhanced Stickman V8.0 archive. The labs retain their individual revision numbers. No open-source license has been selected for this preview.
