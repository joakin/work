#!/usr/bin/env node

import { resolve } from "node:path";

import puppeteer from "puppeteer";

const input = "./static/cv/index.html";
const output = "./static/cv/cv.pdf";

async function buildPdf(): Promise<void> {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.goto(`file://${resolve(input)}`, {
    waitUntil: "networkidle0"
  });
  await page.pdf({
    path: output,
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

  await browser.close();
}

await buildPdf();
