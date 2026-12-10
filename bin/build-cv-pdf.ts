#!/usr/bin/env node

import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import puppeteer from "puppeteer";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const inputPath = join(root, "static/cv/index.html");
const pdfPath = "static/cv/cv.pdf";
const outputPath = join(root, pdfPath);

async function buildPdf(): Promise<void> {
  const browser = await puppeteer.launch();
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(inputPath).href, {
      waitUntil: "networkidle0"
    });
    await page.pdf({
      path: outputPath,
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
  } finally {
    await browser.close();
  }
}

await buildPdf();
console.log("Written " + pdfPath);
