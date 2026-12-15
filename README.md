# FED.  —  Engineering the Legend

**AI Experiments / 002**  ·  1988 McLaren MP4/4  ·  Honda RA168E

[Open the interactive exhibit](https://federiconassi15.github.io/AYRTON-DEMO/)  ·  [Watch the 18-second preview](https://raw.githubusercontent.com/federiconassi15/AYRTON-DEMO/main/docs/media/preview.mp4)  ·  [See the film contact sheet](docs/media/contact.jpg)

[![Reconstructed number 12 in the Blender studio](docs/media/studio.jpg)](https://federiconassi15.github.io/AYRTON-DEMO/)

Look down into the cockpit. Remove a front wheel to see how little room the brake has inside the rim. Lift the bodywork, then take the twin-turbo V6 out of the chassis. The engine can run on a virtual test stand or drive a simulated six-speed transmission.

This independent educational reconstruction uses original geometry and synthesized sound. It has no official affiliation with McLaren, Honda, Formula One or the Senna estate.

## First drive

| Where | What to try |
| --- | --- |
| Exhibition | Drag to orbit. Scroll or pinch to zoom. Shift-drag or use two fingers to pan. R resets the camera. |
| Inspect the car | Choose Cockpit, Front brake or Engine bay in the camera menu. Use **Lift bodywork** to see how the engine fits behind the seat. |
| Explore the engine | Follow the lift into the inspection space. The return control reverses a move in progress. |
| Inspect | Pick the mesh directly or use the parts list. Isolate a part, hide it, turn on labels or restore the complete assembly. |
| Explode | Adjust the separation slider and look between the two banks of cylinders. |
| Cutaway | Pause and drag the crank through 720°. The indicator follows A1. Blue traces the incoming charge and amber traces combustion and exhaust. |
| Test bench | Enable sound, switch on ignition and press Start. Hold W, ↑ or the pedal. Drag down for proportional input. Change load and compare the response. |
| Drivetrain | Accelerate in first. Shift up with E or + and down with Q or −. The clutch and gear ratios link wheel speed to engine speed. |

The guide contains audio level, frame rate, reduced motion and four rendering settings. The sound starts only on request. The small speed display stays blank on the stationary stand.

![Exploded RA168E with separated banks, turbos and centre assembly](docs/media/assembly.jpg)

## How it works

The exhibit assembles indexed surfaces in metres. Its 59 inspectable engine groups share crank phase, cam timing and turbo speed. The simulation runs at 240 fixed steps per second. A 3D pedal, Web Audio synthesizer and instruments read that state. **1:200** slows the mechanism on screen while the gauges and audio continue at normal speed.

The browser downloads about 0.6 MB before compression, including local fonts, a decal atlas and precomputed chassis lighting. WebGL 2 draws the model and a separate picking pass. A software rasterizer provides the same part controls on systems without WebGL 2. Lower the rendering quality on slower hardware.

[Technical notes](docs/ENGINEERING.md)  ·  [Research and rights](docs/SOURCES.md)  ·  [Model changes](docs/media/comparison.jpg)  ·  [Test report](docs/VERIFICATION.md)

## Run locally

Use Node.js 24 to run the tests and optional exporters. The site needs only a static HTTP server. No package install, API key or remote asset service is required.

```sh
git clone https://github.com/federiconassi15/AYRTON-DEMO.git
cd AYRTON-DEMO
node --test tests/*.mjs
python3 -m http.server 8080 --directory site
```

Open [localhost:8080](http://localhost:8080/). The [layout fixture](http://localhost:8080/layout.html) runs portrait and landscape instances side by side. These frames exercise CSS breakpoints on the current browser.

```sh
node scripts/offline.mjs
node scripts/model.mjs
```

The first command produces a portable offline HTML file. The second writes a single GLB with the engine installed and the bodywork on its own branch. The model contains 78 editable meshes. The [production guide](docs/PRODUCTION.md) covers lighting, Blender import, film rendering and editing.

## Film and production

The 75-second master is a separate 1920 × 1080, 60 fps production. The cameras, titles, stereo mix and edit are authored in [film](film/). It shares the model and simulation with the website. A second, 30-second edition uses portrait cameras. Full-resolution masters are delivered separately to keep the repository small.

[![Interactive model viewed from the front](docs/media/mp44.jpg)](docs/media/preview.mp4)

The AI-assisted workflow combined Switchboard, Precision, Atelier, Orbit, Sculpt, Forge, Pilot, Montage and specialist work on instrumentation, timing and sound. [Production methods and actual roles](docs/PRODUCTION.md) explain the implementation.

## Deployment

The production source is `site/`. Pages serves the root of `gh-pages`. From a clean checkout of the intended source revision, run `bash scripts/publish.sh` to test and publish. It fetches the existing branch, copies the static files to a temporary worktree and pushes a fast-forward commit if needed. Review any retired assets separately. GitHub's built-in Pages workflow deploys that branch. Check [Actions](https://github.com/federiconassi15/AYRTON-DEMO/actions) and open the [project URL](https://federiconassi15.github.io/AYRTON-DEMO/) after publishing.

## Scope

Honda's technical report and archive inform the dimensions and power reference. The envelope, plumbing routes, timing, gear set, torque curve, aerodynamic details and material finishes include estimates. The livery uses McLaren lettering in place of tobacco branding. A static helmet on a stand commemorates Ayrton Senna. The film and sound are original reconstructions. No works CAD, archival audio or race telemetry is included. See [source notes and third-party rights](docs/SOURCES.md) before reuse.
