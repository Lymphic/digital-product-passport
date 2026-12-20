import { readFileSync } from "node:fs";
import { join } from "node:path";

import { PassportWorkspace } from "@/components/PassportWorkspace";
import { getDataMode } from "@/lib/api";
import { normalizePassport } from "@/lib/normalize";
import type { Passport } from "@/lib/types";

function loadDemoPassport(): Passport | null {
  try {
    const raw = readFileSync(join(process.cwd(), "public", "demo", "passport.json"), "utf8");
    const parsed: unknown = JSON.parse(raw);

    return normalizePassport(parsed);
  } catch {
    return null;
  }
}

export default function HomePage() {
  const mode = getDataMode();
  const initialPassport = mode === "demo" ? loadDemoPassport() : null;

  return <PassportWorkspace initialPassport={initialPassport} mode={mode} />;
}
