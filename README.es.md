# voces · æ voices

**Un índice para todas las voces del æ LAB.** Voces pequeñas, abiertas y en tu dispositivo: quiénes son, qué motor las habla, su licencia y crédito, y cómo cada línea hablada deja un recibo.

[English](README.md) · registro: [`voices.json`](voices.json) (`ae.voices/0.1`)

> Ninguna voz se clona sin permiso de la persona.
> La identidad no transfiere autoridad: HUMAN://ROOT.

## Motores

| motor | idioma | qué es | licencia |
| --- | --- | --- | --- |
| [tiny-voca](https://huggingface.co/n4ze3m/tiny-voca) | inglés | TTS de 4.5M parámetros, revisión fija `5fe0664`, verificada con SHA-256 | Apache-2.0 |
| [tiny-voca-latam](https://github.com/LutheranInstitute/tiny-voca-latam) | es-419 / es-ES | tiny-voca-es + front end LATAM (seseo, yeísmo, *x* mesoamericana), rev `9898eae` | GPL-3.0 · modelo Apache-2.0 |
| [chimera](https://github.com/MYaelMendez/chimera-vocal-synth) | inglés / IPA | voz por modelado físico (vía aérea simulada, Rust/WASM) | listada, aún no conectada |

## Voces

| voz | motor | identidad |
| --- | --- | --- |
| **F2** | tiny-voca, tiny-voca-latam | "nous girl" · voz raíz · principal HUMAN://ROOT |
| **M2** | tiny-voca, tiny-voca-latam | "hermes-agent" · voz de construcción · principal agente |
| **æ-F1** | tiny-voca-latam | de novo (0.75 F2 + 0.25 M2), no pertenece a nadie · escuchada y aprobada por Yæl en la mezcla privada de 34 s (2026-12-21) |
| **æ-M1** | tiny-voca-latam | de novo (0.25 F2 + 0.75 M2), no pertenece a nadie · escuchada y aprobada por Yæl en la mezcla privada de 34 s (2026-12-21) |
| **Neuromitosis** | tiny-voca-latam (M2) | la voz para Unicode y PLÆYR · [repo](https://github.com/LutheranInstitute/neuromitosis-voice) |

## Elenco (æ://motion_pictures)

| personaje | papel | voz (es-419) |
| --- | --- | --- |
| **wætz** | voz raíz · la idea | tiny-voca-latam M2 +2.0 |
| **Asimov** | voz de construcción · el plan | tiny-voca-latam F2 −1.5 |

Las fichas viven en [molt-photos/cast](https://github.com/LutheranInstitute/molt-photos/tree/main/cast).

## Dónde hablan

- **Navegador:** [`ae-voice.js`](https://lutheraninstitute.github.io/aeee-lab/lab/shared/ae-voice.js), en el [hub de Asimov](https://lutheraninstitute.github.io/aeee-lab/lab/asimov/hub/) y el [llm.store LAB](https://lutheraninstitute.github.io/aeee-lab/lab/llm-store/). Nada se descarga hasta que tocas; inglés con tiny-voca, español con tiny-voca-latam. Un recibo `tts.speak` por línea, el texto se guarda como hash.
- **Hermes:** [tiny-voca-voice](https://github.com/MYaelMendez/tiny-voca), solo CPU, recibos encadenados `TTS://SPEAK`.

## Producción audiovisual · main:latam
El [perfil de film](film/main-latam.json) selecciona æ-M1 para narrar y æ-F1 para el relevo en `es-419`. El [renderizador](film/render.mjs) consulta el catálogo, valida todas las tomas antes de sintetizar, genera WAV desde Tiny Voca LATAM local y deja un recibo. No sustituye por F2, no mezcla el film ni aprueba su publicación. Ver el [taller](film/README.md).

## Límites honestos

- tiny-voca-latam fase 1 = voces entrenadas en Madrid con un mapa de pronunciación LATAM. Aún no es una voz mexicana ni guatemalteca; las voces de fase 2 no están entrenadas.
- Yæl escuchó y aprobó æ-F1 y æ-M1 el 2026-12-21 en la mezcla de 34 s de *Cuando se va la señal*. El corte sigue privado.
- Este repo no guarda pesos, ni grabaciones de personas, ni llaves.

## Créditos

- Voice: tiny-voca by n4ze3m (Apache-2.0) · dizione · packaged by MYaelMendez/tiny-voca
- Voz es-419: tiny-voca-es (marcosmaceo, Apache-2.0) · front end LATAM tiny-voca-latam (GPL-3.0) · eSpeak NG 1.52.0 (GPL-3.0)
- Modelo: Asimov 1 © Menlo Research · CERN-OHL-S-2.0 · github.com/menloresearch/asimov-1

L:// Instituto Luterano Latinoamericano · Yæl Méndez · #opensourceware · BORRADOR · PUERTA HUMANA
