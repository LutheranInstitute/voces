# voces · æ voices

**One index for every voice in the æ LAB.** Small, open, on-device voices: who they are, which engine speaks them, their license and credit, and how every spoken line leaves a receipt.

[Español](README.es.md) · registry: [`voices.json`](voices.json) (`ae.voices/0.1`)

> Ninguna voz se clona sin permiso de la persona. No person's voice is cloned without their consent.
> Identity does not transfer authority: HUMAN://ROOT.

## Engines

| engine | language | what | license |
| --- | --- | --- | --- |
| [tiny-voca](https://huggingface.co/n4ze3m/tiny-voca) | English | 4.5M-parameter TTS, pinned rev `5fe0664`, SHA-256 checked | Apache-2.0 |
| [tiny-voca-latam](https://github.com/LutheranInstitute/tiny-voca-latam) | es-419 / es-ES | tiny-voca-es + LATAM front end (seseo, yeísmo, Mesoamerican *x*), rev `9898eae` | GPL-3.0 · model Apache-2.0 |
| [chimera](https://github.com/MYaelMendez/chimera-vocal-synth) | English / IPA | physical-modeling voice (simulated airway, Rust/WASM) | listed, not wired yet |

## Voices

| voice | engine | identity |
| --- | --- | --- |
| **F2** | tiny-voca, tiny-voca-latam | "nous girl" · root voice · principal HUMAN://ROOT |
| **M2** | tiny-voca, tiny-voca-latam | "hermes-agent" · build voice · principal agent |
| **æ-F1** | tiny-voca-latam | de novo (0.75 F2 + 0.25 M2), belongs to no person · heard and approved by Yæl in the 34 s private mix (2026-12-21) |
| **æ-M1** | tiny-voca-latam | de novo (0.25 F2 + 0.75 M2), belongs to no person · heard and approved by Yæl in the 34 s private mix (2026-12-21) |
| **Neuromitosis** | tiny-voca-latam (M2) | the voice for Unicode and PLÆYR · [repo](https://github.com/LutheranInstitute/neuromitosis-voice) |

## Cast (æ://motion_pictures)

| character | role | voice (es-419) |
| --- | --- | --- |
| **wætz** | root voice · the idea | tiny-voca-latam M2 +2.0 |
| **Asimov** | build voice · the plan | tiny-voca-latam F2 −1.5 |

Sheets live in [molt-photos/cast](https://github.com/LutheranInstitute/molt-photos/tree/main/cast).

## Where they speak

- **Browser:** [`ae-voice.js`](https://lutheraninstitute.github.io/aeee-lab/lab/shared/ae-voice.js), used by the [Asimov hub](https://lutheraninstitute.github.io/aeee-lab/lab/asimov/hub/) and the [llm.store LAB](https://lutheraninstitute.github.io/aeee-lab/lab/llm-store/). Nothing downloads until you tap; English uses tiny-voca, Spanish uses tiny-voca-latam. One `tts.speak` receipt per line, text kept as a hash.
- **Hermes:** [tiny-voca-voice](https://github.com/MYaelMendez/tiny-voca), CPU only, `TTS://SPEAK` hash-chained receipts.

## Film production · main:latam
The [film profile](film/main-latam.json) selects æ-M1 for narration and æ-F1 for the handoff in `es-419`. The [runner](film/render.mjs) reads the registry, validates the entire cue sheet before synthesis, renders WAV stems from a local Tiny Voca LATAM checkout, and writes a receipt. It never substitutes F2, mixes a film, or approves publication. See the [workshop](film/README.md).

## Honest limits

- tiny-voca-latam phase 1 = Madrid-trained voices with a LATAM pronunciation map. It is not a Mexican or Guatemalan voice yet; phase 2 voices are not trained.
- æ-F1 and æ-M1 were heard and approved by Yæl on 2026-12-21 in the 34 s mix of *Cuando se va la señal*. The cut stays private.
- This repo holds no weights, no recordings of people, no keys.

## Credits

- Voice: tiny-voca by n4ze3m (Apache-2.0) · dizione · packaged by MYaelMendez/tiny-voca
- Voz es-419: tiny-voca-es (marcosmaceo, Apache-2.0) · front end LATAM tiny-voca-latam (GPL-3.0) · eSpeak NG 1.52.0 (GPL-3.0)
- Modelo: Asimov 1 © Menlo Research · CERN-OHL-S-2.0 · github.com/menloresearch/asimov-1

L:// Instituto Luterano Latinoamericano · Yæl Méndez · #opensourceware · DRAFT · HUMAN GATE
