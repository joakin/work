#!/usr/bin/env node

import fs from "node:fs";
import { dirname } from "node:path";

import ejs from "ejs";
import { parse as md } from "marked";

import { discoverTargets, loadCvData, templatePath } from "./cv-targets.ts";

const template = fs.readFileSync(templatePath, "utf8");
const targets = discoverTargets(process.argv.slice(2));

for (const target of targets) {
  const data = loadCvData(target);
  const html = ejs.render(
    template,
    {
      md,
      assetBase: target.assetBase,
      webUrl: target.webUrl,
      webDisplayUrl: target.webDisplayUrl,
      ...data
    },
    {}
  );

  fs.mkdirSync(dirname(target.htmlPath), { recursive: true });
  fs.writeFileSync(target.htmlPath, html);
  console.log("Written " + target.htmlRelPath);
}
