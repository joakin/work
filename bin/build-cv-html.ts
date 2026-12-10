#!/usr/bin/env node

import fs from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import ejs from "ejs";
import { load as loadYaml } from "js-yaml";
import { parse as md } from "marked";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const htmlPath = "static/cv/index.html";
const cvPath = join(root, "cv/cv.yaml");
const templatePath = join(root, "cv/cv.ejs");
const outputPath = join(root, htmlPath);

const data = loadYaml(fs.readFileSync(cvPath, "utf8"));

if (!isRecord(data)) {
  throw new Error("Expected cv/cv.yaml to contain a YAML object.");
}

fs.writeFileSync(
  outputPath,
  ejs.render(
    fs.readFileSync(templatePath, "utf8"),
    {
      md,
      ...data
    },
    {}
  )
);

console.log("Written " + htmlPath);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
