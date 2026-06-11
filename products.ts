// ═══════════════════════════════════════════════════════════════════════════════
// PRODUCTS CATALOG – All available Data Gifting packages
// Source: Etisalat Data Gifting API v1.0 documentation
// ═══════════════════════════════════════════════════════════════════════════════

import { ProductCode, ProductInfo } from "../types";

export const PRODUCTS: Record<ProductCode, ProductInfo> = {
  // ─── Weekly ────────────────────────────────────────────────────────────────
  RPDATAGIFTING1GBWEEK: {
    code: "RPDATAGIFTING1GBWEEK",
    labelAr: "1 جيجا – أسبوع",
    labelEn: "1 GB – 1 Week",
    gb: 1,
    validityAr: "أسبوع",
    validityEn: "week",
    durationDays: 7,
  },
  RPDATAGIFTING2GBWEEK: {
    code: "RPDATAGIFTING2GBWEEK",
    labelAr: "2 جيجا – أسبوع",
    labelEn: "2 GB – 1 Week",
    gb: 2,
    validityAr: "أسبوع",
    validityEn: "week",
    durationDays: 7,
  },

  // ─── Monthly ───────────────────────────────────────────────────────────────
  RPDATAGIFTING1GBMONTH: {
    code: "RPDATAGIFTING1GBMONTH",
    labelAr: "1 جيجا – شهر",
    labelEn: "1 GB – 1 Month",
    gb: 1,
    validityAr: "شهر",
    validityEn: "month",
    durationDays: 30,
  },
  RPDATAGIFTING3GBMONTH: {
    code: "RPDATAGIFTING3GBMONTH",
    labelAr: "3 جيجا – شهر",
    labelEn: "3 GB – 1 Month",
    gb: 3,
    validityAr: "شهر",
    validityEn: "month",
    durationDays: 30,
  },
  RPDATAGIFTING5GBMONTH: {
    code: "RPDATAGIFTING5GBMONTH",
    labelAr: "5 جيجا – شهر",
    labelEn: "5 GB – 1 Month",
    gb: 5,
    validityAr: "شهر",
    validityEn: "month",
    durationDays: 30,
  },
  RPDATAGIFTING10GBMONTH: {
    code: "RPDATAGIFTING10GBMONTH",
    labelAr: "10 جيجا – شهر",
    labelEn: "10 GB – 1 Month",
    gb: 10,
    validityAr: "شهر",
    validityEn: "month",
    durationDays: 30,
  },
};

/** All packages */
export const getAvailableProducts = (): ProductInfo[] =>
  Object.values(PRODUCTS);

/** Weekly packages only */
export const getWeeklyProducts = (): ProductInfo[] =>
  Object.values(PRODUCTS).filter((p) => p.validityEn === "week");

/** Monthly packages only */
export const getMonthlyProducts = (): ProductInfo[] =>
  Object.values(PRODUCTS).filter((p) => p.validityEn === "month");

/** Type guard – checks if a string is a valid ProductCode */
export const isValidProductCode = (code: string): code is ProductCode =>
  Object.prototype.hasOwnProperty.call(PRODUCTS, code);

/** Get product info by code */
export const getProductInfo = (code: string): ProductInfo | null =>
  isValidProductCode(code) ? PRODUCTS[code] : null;
