# Production guide

[Engineering](ENGINEERING.md) · [Research](SOURCES.md) · [Verification](VERIFICATION.md) · [Contact sheet](media/contact.jpg)

One source assembly serves the interactive application, the film and two editable model exports. The screen-space effects and analytical reflections used by the browser and the movie differ from the separately lit Blender scene. Camera changes in that scene affect its renders only.

## Model revision

![Version comparison under matching cameras](media/comparison.jpg)

The rebuild begins from the front and rear axle centres. The revised nose has a wraparound chevron and swept endplates. The bodywork leaves a duct to each radiator. A narrower white engine cover slopes towards a separate transaxle. The cockpit contains a wind deflector, seat harness, gear lever, instrument panel and three-spoke wheel. Each slick has a rolled shoulder, curved tyre lettering and a recessed centre lock. Removing it exposes a separate carbon disc, caliper and threaded stub.

All commands below assume the repository root on Linux. Website development only requires a static server. The extra tools apply to generating assets, testing and rendering.

| Tool | Purpose |
| --- | --- |
| Node.js 24 | Model generation, offline package, fixed-rate trace and test suite |
| Python 3, Pillow, NumPy, SciPy | Decal generation, type, stereo mix and film validation |
| FFmpeg and ffprobe with libx264 and AAC | Encode, mux, preview and full decode |
| Mesa EGL and GLES 3 shared libraries | Surfaceless rendering. The reference render used llvmpipe. |
| g++ with C++17 | Optional chassis lighting bake |
| Liberation 2 family | Optional regeneration of the livery. See `film/type.py` for font paths. |
| Blender 4.3 | Optional GLB round trip, editable scene and Cycles still |

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install Pillow numpy scipy
mkdir -p work
node --test tests/*.mjs
node scripts/register.mjs > work/parts.json
```

### Change the model

Edit `site/car.mjs` for chassis surfaces and `site/motor.mjs` for the mechanical assembly. Update the decal slot dimensions in `site/geometry.mjs` if changing the atlas layout. Rebuild the visibility field whenever chassis topology, vertex order or positions change. Each byte packs two visibility samples. The browser skips a mismatched vertex count.

```sh
python film/type.py
node scripts/bake.mjs work
node scripts/model.mjs work/FED-002-MP4-4.glb
blender -b --factory-startup --python-exit-code 1 -P scripts/check_model.py -- work/FED-002-MP4-4.glb --save
blender -b work/FED-002-MP4-4.blend --python-exit-code 1 -P scripts/studio.py -- work/FED-002-Studio.png 2304 144 --write
```

The last command adds five cameras and a studio collection to a freshly imported file. Use the clean import as input each time. The saved scene has a 2560 × 1440 default at 128 samples. The supplied still was rendered at 2304 × 1296 with 144 samples. Use Rendered or Material Preview in Blender for the decal texture. In Solid view the underlying vertex colours are visible. Hide the studio collection to work with the car alone. The export is an editable static assembly. JavaScript supplies the moving joints.

### Render the movie

```sh
node film/export.mjs work/check
python film/render.py work/check 1600 raw
node film/export.mjs work/boards film 0 4500 60
python film/render.py work/boards 640 titles
bash film/picture.sh work
bash film/finish.sh work
python scripts/verify_film.py work/FED-002-Engineering-The-Legend.mp4
bash film/portrait.sh work
python scripts/verify_film.py work/FED-002-Portrait.mp4 --portrait
bash scripts/preview.sh work/FED-002-Engineering-The-Legend.mp4
```

The frame exporter takes a destination, mode, first frame, exclusive end and stride. Sample mode writes nine geometry checks. Film mode writes one JSON line per requested frame plus indexed buffers and shader source. `render.py` runs the same GPU programs in an offscreen EGL context, draws focus effects and composites type. It pipes the landscape frames at 2560 × 1440 through a Lanczos downsample. Avoid storing an uncompressed full-length image sequence. `picture.sh` overwrites picture.mp4 in the chosen work folder.

[The master timeline](../film/timeline.mjs) samples the trace at four physics ticks per frame. [Portrait](../film/portrait.mjs) has its own cuts, lens, orientation and camera targets. Its sound edit uses the generated stereo WAV. The 18-second GitHub sample uses separate excerpts from the 75-second master. No browser capture is involved.

| Master time | Scene | Edit or motion cue |
| --- | --- | --- |
| 0–6.5 s | The complete car | Side profile to front three-quarter, with the year and model name |
| 6.5–14 s | Helmet, cockpit, wheel | Curved visor, steering rim, then wheel centre in progressively tighter framing |
| 14–22 s | Extraction | Bodywork lifts, the chassis recedes and the camera follows the engine |
| 22–33 s | The assembly | Establish the RA168E, then expand by part offsets |
| 33–43.5 s | Internals | Compressor, 720° cycle indicator, rods and valves |
| 43.5–50 s | Reassembly on the stand | Rig rises, ignition at 46 s, starter at 47 s |
| 50–54 s | Pedal and unloaded run | Throttle input and rise to the limiter |
| 54–65 s | Simulated drivetrain | Launch, automatic shift cues in the film trace, throttle lift and stop |
| 65–75 s | Return | Install the engine, close the cover and resolve to the FED. title |

### Production roles

The following creative workflows informed the work. They are design and engineering guidance. Running the code requires none of the private plugins.

| Workflow | Concrete contribution |
| --- | --- |
| Switchboard and Precision | Coordinated source research, common component definitions, simulation, sound, inspection and film verification. The reusable Precision composite remains private. |
| Atelier, Loom and Kinetic / d3motion-pro | Title hierarchy, focus controls, displacement easing, keyboard and reduced-motion behaviour. |
| Orbit and Sculpt | Parametric surface planning, reusable geometry, studio shading, joint locations and asset checks. Rendering uses native WebGL 2 and OpenGL ES. |
| Pilot, Forge and Arcade | Static delivery, fixed simulation steps, reversible transitions, input state and validation. |
| Pulse | Instruments driven by the solver, with separate physical and slow visual clocks. |
| Montage and Cinema | Shot sequence, matching cuts, lens paths, independent offline frames and film finishing. |
| Resonance and Echo | Shared exhaust synthesis, procedural score, timed changes, peak and loudness measurements. |

The browser bundle includes no framework runtime, outside analytics or model-service calls. The source and test reports describe what was measured, what was estimated and what remains unverified.
