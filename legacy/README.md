# Legacy baseline

`commslab-v34.html` is the **untouched** single-file build of CommsLab v34, exactly as handed over from Claude Cowork
(3,074,180 bytes, SHA-256 `33ce412210a57ef2dc0ea292580f6f9371f42ff50ce9be082cea34a709b6e136`).

It is kept for two reasons:

1. **Provenance.** It is the only artefact that existed before the source was recovered.
2. **Golden master.** `npm run test:equiv` loads this file and the new build side by side (same seeded randomness) and
   fails if any module renders differently. Do not edit it. If it must change, say why in `CHANGELOG.md`.
