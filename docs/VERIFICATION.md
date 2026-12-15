# Verification record

Checked 15 December 2026. [Live exhibit](https://federiconassi15.github.io/AYRTON-DEMO/) · [Pages delivery](https://github.com/federiconassi15/AYRTON-DEMO/actions/runs/49591330368) · [Test source](../tests/engineering.mjs)

## Browser observations

The public site was opened in Chrome. This environment ran the compatibility renderer. Direct interaction covered exhibition, sound enable and disable, guide, part picking, isolation, hiding, restoring, labels, separation slider, cutaway pause and scrub, ignition interlock and start, pedal input by keyboard, gear selection, stop and return to the car.

On the revised model the Cockpit, Front brake and Engine bay presets showed the appropriate assemblies. The bodywork control changed state and the engine appeared in the chassis. In neutral the display showed 1,850 rpm at idle, then 12,241 rpm with the limiter active and no road speed. In a separate drivetrain check the display showed 30 km/h in first and 36 km/h after an upshift and another throttle input. These are sample UI observations, not vehicle performance claims.

Portrait 390 × 844 and landscape 844 × 390 browser frames showed the car and controls. The landscape frame completed extraction. These checks cover viewport layout on desktop Chrome. Physical touch devices, Safari, Firefox, Windows, hardware WebGL 2 drivers and sustained mobile performance were not tested.

During review a wheel removal exposed the open centre of the model disc. The final revision adds the bearing and threaded stub, improves the close-up title contrast and removes the initial renderer notification. [The main rebuild](https://github.com/federiconassi15/AYRTON-DEMO/actions/runs/49590402436) and [the follow-up](https://github.com/federiconassi15/AYRTON-DEMO/actions/runs/49591330368) both passed the Pages workflow.

## Automated checks

`node --test tests/*.mjs` passed 12 tests with zero failures. Coverage includes rod closure over both banks, 50.8 mm piston travel, 2:1 crank-to-cam speed, crank phase, starter and ignition interlocks, idle, rev cut, load response, shift rejection, pressure lag, ratio conversion, reversible transforms, finite geometry, unique IDs, phone and desktop CPU picking, deterministic audio, local assets, wheel centres, lighting counts, bodywork isolation and 4,500 film camera samples. The offline package was generated, dependency checked and parsed by Node. Local file playback depends on the opening browser.

The GLB was imported into Blender 4.3.2 and checked for mesh bounds, indexed parts, materials and an embedded 1024 × 4096 atlas. It contained 78 meshes and 355,152 polygons, with an envelope of 4.394 × 2.127 × 0.940 m. A separate Cycles render checked the imported presentation. The assembled browser view submits about 258,000 triangles and the extracted engine about 111,000 including contact shadows. The full assembly holds 131 groups including effects, stand and pedal.

## Encoded outputs

| Measurement | Landscape | Portrait |
| --- | --- | --- |
| Video | 1920 × 1080 | 1080 × 1920 |
| Duration of each stream | 75.000 s | 30.000 s |
| Unique presentation timestamps | 4,500 | 1,800 |
| Codec and rate | H.264, yuv420p, 60 fps | H.264, yuv420p, 60 fps |
| Sound | 48 kHz stereo AAC | 48 kHz stereo AAC |
| Integrated loudness | −15.18 LUFS | −15.94 LUFS |
| Decoded peak | −4.56 dBTP | −4.14 dBTP |
| Loudness range | 20.10 LU | 19.50 LU |
| Full stream decode | Pass | Pass |
| Fast-start index | Pass | Pass |

[The verification script](../scripts/verify_film.py) checks stream settings, duration, every presentation timestamp, decoding, mean frame luma and loudness. No black frame was detected. The lowest mean luma in the landscape cut is the end of the tight wheel shot at frame 839. The master and portrait timing use the same event trace and separate edits. The landscape render predates a small addition behind the wheel centres. The later portrait render and downloadable meshes include the threaded hub detail.

Visual review covered angle-matched before and after frames, all shot groups on contact sheets, full-resolution master frames including the vehicle title and drivetrain display, and one-second samples of the portrait cut. No continuous real-time viewing or speaker listening test is claimed. Audio verification used signal measurements, clock agreement and interface states. The simulation has no live validation against a surviving RA168E or dyno trace.
