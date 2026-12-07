# Matching portraits and live avatars

The approved direction is to keep the new hyperrealistic Alex, Juliana and Lucía portraits and create live faces from those exact images. All three images passed the provider's Phoenix-4.5 image validation. Three custom faces were submitted on December 7, 2026. Private job IDs and status live in `.cloud/matching-faces.json`.

Alex uses the committed image at revision `c2f00bf`; Juliana and Lucía use business-counter images at revision `ca79c3a`, on the `avatar-identity-match` branch. The training URLs use that revision, so later branch changes cannot alter training inputs. Existing default voices were retained. No system prompt, tool, ordering logic, bank workflow or healthcare workflow was changed by face creation.

## Release gate

Phoenix-4.5 first exposes a watermarked preview. Do not activate it in the OneSource demo. Require both `status: completed` and `finetune_status: completed` for every new face. The old working faces remain configured until then.

1. Check: `node --env-file=.cloud/runtime.env --import tsx scripts/matching-faces.ts`.
2. Once all faces are fully tuned, add `--stage` to create `.cloud/matching-faces-runtime.env`. This does not change the current runtime or PAL defaults.
3. Run short live tests using that candidate environment. Verify face identity, English/Spanish media and existing tools; close every call. Record actual results in `.cloud/matching-faces-live-verified.json`, keyed by `alex`, `juliana`, `lucia`, with `faceId`, `media: true`, `closed: true` for each verified face. Never write passing evidence before running the checks.
4. Run the script with `--activate`. It checks readiness and evidence, backs up settings, changes each PAL's default face, verifies prompts/layers were preserved, and writes the private runtime environment. PAL defaults cover meetings; explicit environment face IDs cover app conversations.
5. Publish the committed app and updated runtime through the existing GCP workflow. Cloud sign-in was renewed on December 7, 2026. Verify the hosted experience after publication.

No training-completion automation or background publication has been configured. The creation jobs run on the provider, but final activation requires the checks above. Do not create duplicate faces when resuming; reuse the stored IDs.

Documentation: [Image to Face](https://docs.tavus.io/sections/faces/image-to-face-quickstart), [preview versus finished tuning](https://docs.tavus.io/sections/faces/phoenix-45-preview-and-status).

## Business counters and public access

Juliana and Lucía received identity-preserving bank and restaurant counter images. Both passed image validation. Creating the first replacement job was rejected with HTTP 402, “Payment required”; neither counter version was submitted. The private manifest still references the original three training jobs. Their backup is retained in `.cloud/matching-faces-before-counters.json`. Resolve the provider billing/entitlement issue before submitting the counter images, then persist each returned ID immediately. The app may be published with working existing live faces while these jobs finish; do not describe the new live faces as activated before verification. Public demos do not require a visitor password. Staff pages and privileged APIs remain protected.
