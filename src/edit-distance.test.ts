import { describe, expect, it } from "vitest";
import { editDistance } from "./edit-distance";

describe("editDistance", () => {
  it("is 0 for identical strings", () => {
    expect(editDistance("gmail.com", "gmail.com")).toBe(0);
    expect(editDistance("", "")).toBe(0);
  });

  it("counts one inserted character as 1", () => {
    expect(editDistance("gmail.com", "gmaill.com")).toBe(1);
    expect(editDistance("", "a")).toBe(1);
  });

  it("counts one deleted character as 1", () => {
    expect(editDistance("gmail.com", "gmai.com")).toBe(1);
    expect(editDistance("gmail.com", "gmailcom")).toBe(1);
  });

  it("counts one substituted character as 1", () => {
    expect(editDistance("gnail.com", "gmail.com")).toBe(1);
    expect(editDistance("gmail.con", "gmail.com")).toBe(1);
  });

  it("counts a swap of two neighbouring characters as 1", () => {
    expect(editDistance("gmial.com", "gmail.com")).toBe(1);
    expect(editDistance("yahoo.co.pj", "yahoo.co.jp")).toBe(1);
  });

  it("counts differences in two separate places as 2", () => {
    expect(editDistance("gnail.con", "gmail.com")).toBe(2);
    expect(editDistance("yahoo.fr", "yahoo.es")).toBe(2);
  });
});
