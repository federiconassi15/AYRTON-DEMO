# Inside the MP4/4 exhibit

[Exhibit](https://federiconassi15.github.io/AYRTON-DEMO/) · [Evidence and uncertainty](SOURCES.md) · [Verification](VERIFICATION.md)

## Coordinate system and assembly

All model distances are in metres. The car points toward negative X, with positive Y up and positive Z on the driver's left. The front axle is at −1.353 m and the rear at +1.522 m. The resulting wheelbase is 2.875 m. Wheel centres are ±0.912 m in front and ±0.835 m at the rear. The assembled crank axis lies along X at a chosen position of (0.86, 0.162, 0). Body stations were fitted by eye to published views. [car.mjs](../site/car.mjs) generates the swept surfaces, curved markings, sheet work, fittings and cooling passages. The cross sections of the sidepods retain straight walls and rounded corners around real openings.

The [geometry builder](../site/geometry.mjs) samples indexed surfaces with derivatives for shading normals. Each vertex holds position, normal, RGB, roughness, material class and UV. Each part records its stable ID, parent group, description, material set, index interval, local bounds and optional motion and separation functions. [scene.mjs](../site/scene.mjs) evaluates the current state without accumulating transforms.

| Group | Rest space and pivot | Motion |
| --- | --- | --- |
| Chassis, suspension, wheels, brakes | Car frame. The GLB recentres individual meshes on local bounds. | A common transform carries the chassis away during the reveal. Wheel removal leaves the disc, caliper and centre bearing. |
| Sidepods and engine cover | Bodywork frame | Translate upwards and slightly aft. The in-car inspection toggle fades this group in place. |
| Engine cases and ancillaries | Crank-centred engine frame | Lift together. Separate by component-specific vectors for the exploded view. |
| Crank, rods and pistons | Crank axis, journal centres and individual bore axes | Rotate or translate according to a shared angle. |
| Cams, valves and impellers | Individual shaft or guide axes | Half-speed cams, phase-dependent lift and opposite compressor rotations. |
| Test stand and accelerator | Stand under the crank and an independent pedal viewport | Rise into view and rotate about the pedal hinge. |

For a complete, machine-readable part register run `node scripts/register.mjs > parts.json`. The GLB export omits the helmet display, visual flow particles, pedal, stand and contact shadows. Its centres are convenient for editing. True kinematic pivots and timed motion live in the source.

## Four-stroke geometry

The primary [Honda references](SOURCES.md) support a 79 mm bore, 50.8 mm stroke, 80° bank angle and two overhead cams per bank. Swept volume is `6 × π × (79 mm / 2)² × 50.8 mm ≈ 1,494 cm³`. The crank radius r is 25.4 mm. The assumed connecting-rod length L is 100 mm. If θ is crankpin angle relative to the bore axis, piston height measured along that axis is

```text
h = r cos θ + √(L² − r² sin² θ)
rod tilt relative to bore = −asin(r sin θ / L)
```

The illustrative three-throw crank uses pins 120° apart with rods on each side of each throw. The two banks sit 40° either side of vertical. At the reference pose, A1 starts its power stroke. The other bank follows 80° later, giving alternating 80° and 160° intervals in this model. Honda's actual firing order and pin offsets remain unverified. Longitudinal spacing of 102 mm and the 11 mm rod offsets are estimates.

The crank completes 720° per working cycle. The cams rotate 360°. Model valves move through an idealised positive sine profile with an 8.5 mm maximum. Exhaust lift occupies 180–360° and intake lift 360–540° measured from the power stroke. Compression closes the cycle. No overlap, cam flex, contact dynamics or finite combustion duration is solved. The port colours trace phases. They do not measure pressure or gas velocity. Visual slow motion accumulates 1/200 of the normal angle increment to avoid jumps.

## Turbocharging, fuel and cooling

The [power unit](../site/motor.mjs) groups short exhaust primaries by bank, with turbine and compressor housings, charge ducts, air-to-air intercoolers, a plenum, runners and head covers. Body-side heat exchangers and coolant paths are separate. The model depicts fuel rails, simplified ignition wiring and a shallow dry sump. It does not simulate fuel chemistry, detailed dual injector timing, oil scavenging, moving wastegate internals or compressor maps.

[The solver](../site/dynamics.mjs) integrates at 240 Hz. Browser callbacks cap catch-up to 180 ms. Input demand is smoothed with 150 ms opening and 102 ms closing constants. A dimensionless spool target depends on rpm and effective throttle. It rises over about 246 ms and decays over about 353 ms. Manifold pressure follows a second filter with a 55 ms constant and a 2.5 bar **absolute** ceiling. The display's turbo rpm is an illustrative 115,000 × spool. Temperature is a single 39-second lag driven by run state and estimated power.

## Torque and load

The model interpolates a hand-shaped torque envelope. The full-load endpoint of 391.25 N·m at 12,300 rpm gives about 504 kW. The 428 N·m peak near 9,450 rpm is a design choice. No historical dyno trace was available. With effective throttle g and absolute pressure p in bar, the display uses

```text
T = envelope(rpm) × g × (0.45 + 0.55 × max(0, p − 1) / 1.5)
P in kW = T × rpm × 2π / 60,000
```

The indicated torque excludes idle governor effort and starter torque. A 0.69 s cranking stage precedes a governed 1,850 rpm idle. The illustrative inertia is 0.148 kg·m². An ignition cut at 12,270 rpm releases below 11,830 rpm. The numerical cap is 12,300 rpm. These thresholds express an interpretation of a reported operating point. They are unsuitable for tuning a real engine.

In neutral, a virtual brake absorbs up to 400 N·m over a speed-dependent ramp. Road speed is zero and the display shows a dash. Selecting Drivetrain adds launch slip, clutch torque limited to −245 through 530 N·m, a 128 ms shift interruption, an efficiency factor of 0.93, a traction cap, rolling resistance and quadratic drag. The inertial mass is 615 kg plus up to 70 kg of adjustable load. The historical vehicle figure of 540 kg is distinct from this loaded estimate.

| Assumed transmission parameter | Value |
| --- | --- |
| Six forward ratios | 2.700, 1.980, 1.560, 1.284, 1.086, 0.929 |
| Final drive | 4.64 |
| Rolling radius | 0.330 m |

For a locked clutch, `km/h = rpm × 2π × radius × 3.6 / (60 × gear × final drive)`. The solver integrates acceleration to allow slip. An inverse conversion rejects a downshift that would overspeed the model. There is no steering, tyre temperature model, track surface or race-lap prediction.

## Audio and visual clocks

[Voice](../site/sound.mjs) synthesizes two offset pulse trains, rotational harmonics, filtered exhaust, mechanical noise, spool, throttle lift and starter events. Smoothed state updates drive a continuous oscillator phase. The Web Audio path uses an AudioWorklet with a ScriptProcessor fallback and a user-controlled gain. No audio is requested until the sound button is used. Video samples read the same engine trace at 48 kHz, 200 samples per solver tick. The sound follows simulated rpm even when the displayed mechanism moves slowly.

The exhibition shader combines procedural studio reflectors, surface-specific shading, contact shadows, depth postprocessing and 144-direction diffuse visibility on the static chassis. The baked field stays with the mesh when components are hidden. The GPU picking pass writes part IDs. The CPU rasterizer instead keeps an ID buffer and uses simplified per-vertex shading. These are engineering illustrations. Clearances, transparent overlaps, steering link kinematics and service operations have no collision or tolerance certification.
