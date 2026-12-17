#!/usr/bin/env node

import fs from "node:fs";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";

import puppeteer from "puppeteer";

import { discoverTargets } from "./cv-targets.ts";

const targets = discoverTargets(process.argv.slice(2));

async function buildPdfs(): Promise<void> {
  const browser = await puppeteer.launch();
  try {
    const page = await browser.newPage();
    for (const target of targets) {
      fs.mkdirSync(dirname(target.pdfPath), { recursive: true });
      await page.goto(pathToFileURL(target.htmlPath).href, {
        waitUntil: "networkidle0"
      });
      await page.pdf({
        path: target.pdfPath,
        format: "A4",
        scale: 0.75,
        printBackground: true,
        margin: {
          top: "1cm",
          left: "1cm",
          right: "1cm",
          bottom: "1cm"
        }
      });
      console.log("Written " + target.pdfRelPath);
    }
  } finally {
    await browser.close();
  }
}

await buildPdfs();
