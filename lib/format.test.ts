import { describe, expect, it } from "@jest/globals";

import {
  discountPercent,
  formatAddress,
  formatAddressLines,
  formatDate,
  formatPrice,
  titleCase,
} from "./format";

describe("formatPrice", () => {
  it("groups digits the Indian way", () => {
    expect(formatPrice(712)).toBe("\u20B9712");
    expect(formatPrice(129900)).toBe("\u20B91,29,900");
    expect(formatPrice(10000000)).toBe("\u20B91,00,00,000");
  });

  it("keeps decimals only for fractional amounts", () => {
    expect(formatPrice(8599.5)).toBe("\u20B98,599.50");
    expect(formatPrice(999.99)).toBe("\u20B9999.99");
  });

  it("handles negatives, zero and missing values", () => {
    expect(formatPrice(-1234.56)).toBe("-\u20B91,234.56");
    expect(formatPrice(0)).toBe("\u20B90");
    expect(formatPrice(null)).toBe("\u20B90");
    expect(formatPrice(undefined)).toBe("\u20B90");
  });

  it("has a fallback for non-finite input", () => {
    expect(formatPrice(Number.NaN)).toBe("\u20B9 0");
    expect(formatPrice(Number.POSITIVE_INFINITY)).toBe("\u20B9 0");
  });
});

describe("discountPercent", () => {
  it("rounds the saving to a whole percent", () => {
    expect(discountPercent(1000, 750)).toBe(25);
    expect(discountPercent(999, 499)).toBe(50);
  });

  it("returns null when there is no real discount", () => {
    expect(discountPercent(1000, 1000)).toBeNull();
    expect(discountPercent(1000, 1200)).toBeNull();
    expect(discountPercent(1000, undefined)).toBeNull();
    expect(discountPercent(undefined, 500)).toBeNull();
  });
});

describe("formatDate", () => {
  it("formats a date without locale APIs", () => {
    expect(formatDate(new Date(2026, 9, 12))).toBe("12 Oct 2026");
  });

  it("returns an empty string for missing or invalid values", () => {
    expect(formatDate(null)).toBe("");
    expect(formatDate(undefined)).toBe("");
    expect(formatDate("not-a-date")).toBe("");
  });
});

describe("formatAddress", () => {
  const address = {
    addressLine1: "12 MG Road",
    addressLine2: "Apt 4",
    city: "Bengaluru",
    state: "KA",
    zipCode: "560001",
    country: "India",
  };

  it("joins only the fields that exist", () => {
    expect(formatAddress(address)).toBe("12 MG Road, Apt 4, Bengaluru, KA, 560001 India");
    expect(formatAddress({ city: "Pune" })).toBe("Pune");
  });

  it("returns an empty string without an address", () => {
    expect(formatAddress(null)).toBe("");
    expect(formatAddress(undefined)).toBe("");
  });

  it("exposes a two-line variant for detail cards", () => {
    expect(formatAddressLines(address)).toEqual([
      "12 MG Road, Apt 4",
      "Bengaluru, KA, 560001",
      "India",
    ]);
    expect(formatAddressLines(null)).toEqual([]);
  });
});

describe("titleCase", () => {
  it("capitalises each word and splits separators", () => {
    expect(titleCase("men-running_shoes")).toBe("Men Running Shoes");
    expect(titleCase("Men")).toBe("Men");
  });

  it("returns an empty string for missing values", () => {
    expect(titleCase(null)).toBe("");
    expect(titleCase("")).toBe("");
  });
});
