import fs from "node:fs";
import { tavus, TavusError } from "../lib/tavus";

// Check first; stage only fully tuned faces. Never use a watermarked preview.
// Run with the intended private environment file loaded; no credentials printed.
const manifestPath = process.env.MATCHING_FACE_MANIFEST || ".cloud/matching-faces.json";
const envPath = process.env.MATCHING_FACE_ENV || ".cloud/runtime.env";
const candidatePath = ".cloud/matching-faces-runtime.env";
const entries = [
  ["alex", "TAVUS_REPLICA_ID", "TAVUS_PAL_ID"],
  ["juliana", "JULIANA_FACE_ID", "JULIANA_PAL_ID"],
  ["lucia", "LUCIA_FACE_ID", "LUCIA_PAL_ID"],
] as const;
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
let ready = true;
for (const [name] of entries) {
  const id = manifest[name]?.id;
  if (!id) throw new Error(`Missing submitted face: ${name}`);
  const face = await tavus(`/faces/${encodeURIComponent(id)}`, undefined, "GET");
  const tuned = face.status === "completed" && face.finetune_status === "completed";
  ready &&= tuned;
  manifest[name].status = face.status;
  manifest[name].finetuneStatus = face.finetune_status ?? null;
  manifest[name].checkedAt = new Date().toISOString();
  console.log(JSON.stringify({ name, status: face.status, tuning: face.finetune_status ?? null, ready: tuned }));
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), { mode: 0o600 });
const stage = process.argv.includes("--stage");
const activate = process.argv.includes("--activate");
if ((stage || activate) && !ready) throw new Error("Matching faces are not all fully tuned. Existing configuration is unchanged.");
if (stage || activate) {
  let text = fs.readFileSync(envPath, "utf8");
  for (const [name, key] of entries) {
    const re = new RegExp(`^${key}=.*$`, "m");
    const value = `${key}=${manifest[name].id}`;
    text = re.test(text) ? text.replace(re, value) : text + `\n${value}\n`;
  }
  fs.writeFileSync(candidatePath, text, { mode: 0o600 });
  console.log("Staged matching faces in a private candidate environment. Current deployment unchanged.");
}
if (activate) {
  if (!fs.existsSync(".cloud/matching-faces-live-verified.json"))
    throw new Error("Run the live matching-face checks before activation.");
  const proof = JSON.parse(fs.readFileSync(".cloud/matching-faces-live-verified.json", "utf8"));
  if (!entries.every(([name]) => proof[name]?.faceId === manifest[name].id && proof[name]?.media && proof[name]?.closed))
    throw new Error("Live check evidence is incomplete or references different faces.");
  const palIds = entries.map(([, , key]) => process.env[key]);
  if (palIds.some((id) => !id) || new Set(palIds).size !== 3)
    throw new Error("Each assistant must have a separate configured PAL.");
  const before = [];
  for (const [name, , palKey] of entries) {
    const pal = await tavus(`/pals/${process.env[palKey]}`, undefined, "GET");
    before.push({ name, palKey, pal });
  }
  fs.writeFileSync(".cloud/matching-face-pal-backup.json", JSON.stringify(before), { mode: 0o600 });
  const changed: typeof before = [];
  async function patch(id: string, face: string) {
    try {
      await tavus(`/pals/${id}`, [{ op: "replace", path: "/default_face_id", value: face }], "PATCH");
    } catch (error) {
      if (!(error instanceof TavusError && error.status === 304)) throw error;
    }
  }
  try {
    for (const record of before) {
      await patch(process.env[record.palKey]!, manifest[record.name].id);
      changed.push(record);
      const after = await tavus(`/pals/${process.env[record.palKey]}`, undefined, "GET");
      if (after.default_face_id !== manifest[record.name].id || after.system_prompt !== record.pal.system_prompt || JSON.stringify(after.layers) !== JSON.stringify(record.pal.layers))
        throw new Error(`Unexpected configuration change for ${record.name}`);
    }
  } catch (error) {
    for (const record of changed.reverse()) await patch(process.env[record.palKey]!, record.pal.default_face_id);
    throw error;
  }
  fs.copyFileSync(envPath, envPath + ".before-matching-faces");
  fs.copyFileSync(candidatePath, envPath);
  console.log("Matching live faces activated in PAL defaults and local runtime settings. Publish the runtime to update the hosted app.");
}
