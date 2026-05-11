import fs from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";

import Handlebars from "handlebars";
import {chromium} from "playwright";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const baseDir = path.resolve(__dirname, "..");

const templates = {
  generic: "generic.html",
  invoice: "invoice.html",
};

Handlebars.registerHelper("or", (left, right) => left || right);
Handlebars.registerHelper("entries", (value) =>
  Object.entries(value || {}).map(([key, val]) => ({
    key: key.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase()),
    val,
    isObject: val && typeof val === "object" && !Array.isArray(val),
    isArray: Array.isArray(val),
  })),
);

export function safeFilename(value, fallback = "generated.pdf") {
  const filename = String(value || fallback).replace(/[^a-zA-Z0-9._/-]/g, "_");
  return filename.toLowerCase().endsWith(".pdf") ? filename : `${filename}.pdf`;
}

export async function renderHtml(payload) {
  const templateKey = payload.template || "generic";
  const templateFile = templates[templateKey];
  if (!templateFile) {
    throw new Error(`Unsupported template '${templateKey}'. Use one of: ${Object.keys(templates).join(", ")}`);
  }

  const templatePath = path.join(baseDir, "templates", templateFile);
  const source = await fs.readFile(templatePath, "utf8");
  const template = Handlebars.compile(source, {noEscape: false});

  return template({
    title: payload.title || payload.data?.title || "Generated Document",
    rawText: payload.raw_text || payload.rawText || "",
    data: payload.data || {},
    generatedAt: new Date().toLocaleString("en-IN"),
  });
}

export async function generatePdf(payload, outputPath) {
  const html = await renderHtml(payload);
  const browser = await chromium.launch({headless: true});

  try {
    const page = await browser.newPage();
    await page.setContent(html, {waitUntil: "networkidle"});
    await page.pdf({
      path: outputPath,
      format: "A4",
      printBackground: true,
      margin: {
        top: "14mm",
        right: "14mm",
        bottom: "14mm",
        left: "14mm",
      },
    });
  } finally {
    await browser.close();
  }
}
