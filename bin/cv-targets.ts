import fs from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { load as loadYaml } from "js-yaml";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const baseCvPath = join(root, "cv/cv.yaml");
export const variantsDir = join(root, "cv/variants");
export const templatePath = join(root, "cv/cv.ejs");

const BASE_WEB_URL = "https://chimeces.com/work/cv/";
const BASE_WEB_DISPLAY = "chimeces.com/work/cv";

export interface WorkPosition {
  id?: string;
  start: number;
  end?: number;
  position: string;
  collapsed?: boolean;
  what?: string;
  details?: string;
}

export interface WorkEntry {
  id?: string;
  employer: string;
  start?: number;
  end?: number;
  position?: string;
  collapsed?: boolean;
  what?: string;
  details?: string;
  positions?: WorkPosition[];
}

export interface ExtraLink {
  label: string;
  text: string;
  url: string;
  className?: string;
}

export interface ExtraSection {
  id: string;
  title: string;
  body: string;
}

export interface WorkOverride {
  employer?: string;
  position?: string;
  collapsed?: boolean;
  what?: string;
  details?: string;
}

export interface CvTarget {
  slug: string | null;
  sourcePath: string;
  htmlRelPath: string;
  pdfRelPath: string;
  htmlPath: string;
  pdfPath: string;
  assetBase: string;
  webUrl: string;
  webDisplayUrl: string;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function discoverTargets(filterSlugs?: string[]): CvTarget[] {
  const targets: CvTarget[] = [
    {
      slug: null,
      sourcePath: baseCvPath,
      htmlRelPath: "static/cv/index.html",
      pdfRelPath: "static/cv/cv.pdf",
      htmlPath: join(root, "static/cv/index.html"),
      pdfPath: join(root, "static/cv/cv.pdf"),
      assetBase: "",
      webUrl: BASE_WEB_URL,
      webDisplayUrl: BASE_WEB_DISPLAY
    }
  ];

  if (fs.existsSync(variantsDir)) {
    const files = fs
      .readdirSync(variantsDir)
      .filter((name) => name.endsWith(".yaml") || name.endsWith(".yml"))
      .sort();

    for (const file of files) {
      const slug = file.replace(/\.ya?ml$/, "");
      const htmlRelPath = `static/cv/${slug}/index.html`;
      const pdfRelPath = `static/cv/${slug}/cv.pdf`;
      targets.push({
        slug,
        sourcePath: join(variantsDir, file),
        htmlRelPath,
        pdfRelPath,
        htmlPath: join(root, htmlRelPath),
        pdfPath: join(root, pdfRelPath),
        assetBase: "../",
        webUrl: `${BASE_WEB_URL}${slug}/`,
        webDisplayUrl: `${BASE_WEB_DISPLAY}/${slug}`
      });
    }
  }

  if (filterSlugs && filterSlugs.length > 0) {
    const requested = new Set(filterSlugs);
    const filtered = targets.filter((t) =>
      t.slug === null ? requested.has("canonical") || requested.has("cv") : requested.has(t.slug)
    );
    if (filtered.length === 0) {
      const available = targets.map((t) => t.slug ?? "canonical").join(", ");
      throw new Error(`No matching CV targets for [${filterSlugs.join(", ")}]. Available: ${available}`);
    }
    return filtered;
  }

  return targets;
}

function loadYamlObject(filePath: string): Record<string, unknown> {
  const data = loadYaml(fs.readFileSync(filePath, "utf8"));
  if (!isRecord(data)) {
    throw new Error(`Expected ${filePath} to contain a YAML object.`);
  }
  return data;
}

function applyWorkOverrides(
  work: unknown,
  overrides: Record<string, unknown>,
  variantPath: string
): unknown {
  if (!Array.isArray(work)) {
    throw new Error("Expected base cv/cv.yaml 'work' field to be an array.");
  }

  const usedIds = new Set<string>();

  const patchItem = (item: Record<string, unknown>): Record<string, unknown> => {
    const id = item["id"];
    if (typeof id === "string" && Object.hasOwn(overrides, id)) {
      const patch = overrides[id];
      if (!isRecord(patch)) {
        throw new Error(`Expected workOverrides.${id} in ${variantPath} to be an object.`);
      }
      usedIds.add(id);
      return { ...item, ...patch };
    }
    return item;
  };

  const patched = work.map((entry) => {
    if (!isRecord(entry)) {
      return entry;
    }
    const nextEntry = patchItem(entry);
    const positions = nextEntry["positions"];
    if (Array.isArray(positions)) {
      return {
        ...nextEntry,
        positions: positions.map((pos) => (isRecord(pos) ? patchItem(pos) : pos))
      };
    }
    return nextEntry;
  });

  const unusedIds = Object.keys(overrides).filter((id) => !usedIds.has(id));
  if (unusedIds.length > 0) {
    throw new Error(
      `Unknown workOverrides id(s) in ${variantPath}: ${unusedIds.join(", ")}`
    );
  }

  return patched;
}

export function loadCvData(target: CvTarget): Record<string, unknown> {
  const baseData = loadYamlObject(baseCvPath);

  if (target.slug === null) {
    return baseData;
  }

  const variantData = loadYamlObject(target.sourcePath);
  const { workOverrides, ...topLevelOverrides } = variantData;

  const merged: Record<string, unknown> = {
    ...baseData,
    ...topLevelOverrides
  };

  if (workOverrides !== undefined) {
    if (!isRecord(workOverrides)) {
      throw new Error(`Expected workOverrides in ${target.sourcePath} to be an object.`);
    }
    merged["work"] = applyWorkOverrides(merged["work"], workOverrides, target.sourcePath);
  }

  return merged;
}
