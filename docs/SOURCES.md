# Historical references and asset register

This is a reconstruction of the 1988 number 12 McLaren. The studio, digital presentation and exploded arrangement are contemporary design choices. No McLaren or Honda engineering files were available.

## Evidence used

| Reference | What informed the model | Scope |
| --- | --- | --- |
| [Honda Collection · McLaren Honda MP4/4](https://global.honda/en/F1/machine/1988_McLarenHondaMP44/) | Number 12, 2,875 mm wheelbase, 1,824 / 1,670 mm tracks, 540 kg reference, rear drive, six manual forward speeds, three-shaft layout, double wishbones with pull rods in front and push rods behind. Also the engine speed reference, suspension, tyre sizes and electrical systems. | Primary chassis register. The archive's [three-quarter photograph](https://global.honda/en/F1/machine/1988_McLarenHondaMP44/img/main.jpg) anchors wing profiles, low nose, red cockpit and white engine cover. |
| [Aoki, Otobe, Goto, Miyano, Kawamoto & Ogawa, Honda Technical Review 1, pp. 1–8 (1989)](https://doi.org/10.69239/hondatechnicalreview.1989_1_1) · [article and PDF](https://www.jstage.jst.go.jp/article/hondatechnicalreview/1/0/1_1989_1_1/_article/-char/en) | Honda's RA168E development report. See the specifications and layouts on pp. 2–4 for 80° banks, 79 × 50.8 mm geometry, ductile iron block, aluminium heads, magnesium covers and sump, 146 kg equipped engine, intercooling, sequential fuel supply, paired injectors per cylinder and ceramic turbine technology. | Primary reference for the power unit and power/economy compromise. Drawing proportions, fuel metering and manufacturing details are simplified. |
| [Honda · 1988 RA168E development](https://global.honda/en/POWEREDbyHONDA/1988_ra168e/) | 1,494 cm³ liquid-cooled twin-turbo V6, 32° valve included angle, flat crowns, 9.4 compression ratio and 150-litre fuel restriction. | Corroborates the technical paper. The 1988 2.5 bar rule supersedes the earlier 4 bar limit. |
| [Honda Collection · Lotus 100T](https://global.honda/en/F1/machine/1988_LotusHonda100T/) | Secondary comparison for the same engine family, including twin IHI turbochargers, dry sump, four cams and 24 valves. | The Lotus chassis, bodywork and installation have no role in this model. Prefer the Honda paper for compression. |
| [McLaren Racing · 1988 MP4/4](https://www.mclaren.com/racing/heritage/formula-1/cars/1988-formula-1-mclaren-mp4-4/) | Team history, low chassis and driving position, 15 victories in 16 championship rounds. | Where pressure figures differ, the contemporary Honda engineering report and Honda archive take precedence. |
| [Ultimatecarpage · MP4/4 dimensions](https://www.ultimatecarpage.com/spec/343/McLaren-MP4-4-Honda.html) | Approximate body envelope, 4.394 × 2.134 × 0.940 m. | Secondary proportion check only. The exported width is about 2.127 m with the model's sidewall profiles. |
| [Amalgam Collection · front three-quarter study](https://cdn.shopify.com/s/files/1/2784/4966/files/MP4-4_Front_3.4_Blend_2048x2048.jpg?v=1684148862) | Additional view of the wing endplate sweep, dark inner surface, round shoulder, sidepod lip and rear wing. | A photographed model gives useful silhouette cues. It cannot establish exact geometry. |
| [Senna · design of the helmets and cars](https://www.senna.com/en/o-design-como-diferencial-dos-capacetes-ate-os-carros-da-f-1/) | Yellow shell with green and blue bands. | An empty, stationary tribute helmet appears on its own plinth. No human figure or racing suit is depicted. |

## Interpretation

Honda's 504 kW best-power configuration is about 685 metric horsepower or 676 mechanical horsepower. Fuel-saving operation could be materially lower. Each lap would depend on map, circuit, gearing and fuel allowance. The exhibit uses a 12,300 rpm reference and one estimated continuous curve, with the 504 kW target applied at that reference speed. The paper does not supply the synthetic torque trace shown here. Likewise a 2.5 bar absolute limit corresponds to roughly 1.5 bar over 1 bar ambient. All manifold readouts use absolute units.

The monocoque, wing sections, suspension hard points, fixtures, brake internals, radiators, intercooler routing, exhaust collectors, actuator clearances and steering hardware are visual estimates. The helmet and livery combine recognisable features from several views. Letter shapes and sponsor placements are approximate. McLaren lettering replaces tobacco marks, and the name and flag sit on the cockpit sides. No single race weekend is claimed. [Engineering notes](ENGINEERING.md) list the assumed masses, gears, thermal response, crank, valve and boost equations.

## Asset attribution and rights

| Asset | Origin | Distribution |
| --- | --- | --- |
| Car, helmet, engine, pedal, stand and lighting | Original parametric surfaces in `site/`. The GLB and Blender files are generated from that source. | The site contains no commercial mesh or game capture. A [candidate model](https://sketchfab.com/3d-models/mclaren-mp44-1988-wwwvecarzcom-93951c2608ec402084db21955a67131c) was considered and excluded. |
| Numbers, wordmarks, flag and badges | Typeset or constructed in [type.py](../film/type.py) with Liberation typefaces. Textures carry the resulting pixels. | Liberation font files are external build inputs. [Liberation Fonts](https://github.com/liberationfonts/liberation-fonts) provides the fonts under SIL OFL. Each brand retains its own rights. |
| Interface and film type | [Inter](https://github.com/rsms/inter) regular and bold, local font assets. | SIL Open Font License 1.1, [complete notice](../site/OFL.txt). The offline build includes the notice. |
| Historical articles, photographs, scale reference and video | Links above and [Honda Racing's Goodwood start-up](https://www.youtube.com/watch?v=MCnky8inG6Q). | Reference only. No photographs, archival frames, engine samples or source PDFs are included. No recording with confirmed reuse rights for this distribution was established. |
| Engine sound, transients, music and stereo mix | Original [Web Audio voice](../site/sound.mjs), [sample sequencer](../film/voice.mjs) and [score and mix](../film/mix.py). | Procedural audio with deterministic noise, no sampled third-party performances or commercial tracks. |
| Film, contact sheet and studio stills | Rendered from the project. Film uses GLES and a separate type pass. The independent studio still uses Blender Cycles. | No third-party footage or driver likeness. The shortened repository preview is derived from the finished landscape film. |

The reconstruction is unofficial. No sponsorship or endorsement is implied. Rights in names, historic designs and trademarks remain with their respective holders. This project makes no grant of rights in those marks. No general code or asset licence has been selected for the owner. Third-party notices continue to apply.
