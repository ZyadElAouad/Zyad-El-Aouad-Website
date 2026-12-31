// One page per project and language.
import { readFileSync } from "node:fs";
const list = JSON.parse(readFileSync(new URL("./projects.json", import.meta.url), "utf8"));
export default () => ["en", "ja", "fr", "es", "ar"].flatMap(lang => list.map((p, i) => ({ lang, p, next: list[(i + 1) % list.length] })));
