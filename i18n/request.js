import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";
import { ArabicLocale, EnglishLocale } from "@/services/LocaleService";
import fs from "fs/promises";
import path from "path";
import deepmerge from "deepmerge"; // npm install deepmerge

// Static JSON fallbacks
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";

// Cache folder
const CACHE_DIR = path.join(process.cwd(), ".next-cache/locales");

async function ensureCacheDir() {
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
  } catch {
    // ignore
  }
}

async function saveCache(locale, data) {
  try {
    await ensureCacheDir();
    const filePath = path.join(CACHE_DIR, `${locale}.json`);
    await fs.writeFile(filePath, JSON.stringify(data), "utf-8");
  } catch (err) {
    console.error("Failed to save locale cache:", err.message);
  }
}

async function loadCache(locale) {
  try {
    const filePath = path.join(CACHE_DIR, `${locale}.json`);
    const content = await fs.readFile(filePath, "utf-8");
    return JSON.parse(content);
  } catch {
    return null;
  }
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  const staticMessages = locale === "ar" ? ar : en;
  let messages;

  try {
    let res;
    if (locale === "ar") {
      res = await ArabicLocale();
    } else {
      res = await EnglishLocale();
    }

    if (res?.data) {
      // ✅ Merge API response into static JSON
      messages = deepmerge(staticMessages, res.data);
      await saveCache(locale, messages);
    } else {
      // ✅ API returned nothing → try cache, fallback to static
      messages =
        (await loadCache(locale)) || staticMessages;
    }
  } catch (error) {
    console.error("Locale API failed, using cache or fallback:", error.message);
    messages =
      (await loadCache(locale)) || staticMessages;
  }

  return {
    locale,
    messages,
  };
});
