import { normalizeIdentifier, badMobile } from "../auth";
jest.mock("@/lib/supabase", () => ({ supabase: {} }));

const D = "students.tettesthub.app";

describe("normalizeIdentifier (same as the website)", () => {
  it("accepts a 10-digit mobile with spaces or dashes", () => {
    expect(normalizeIdentifier("98765 43210")).toBe(`919876543210@${D}`);
    expect(normalizeIdentifier("98765-43210")).toBe(`919876543210@${D}`);
  });
  it("accepts +91 and 91 prefixes", () => {
    expect(normalizeIdentifier("+91 98765 43210")).toBe(`919876543210@${D}`);
    expect(normalizeIdentifier("919876543210")).toBe(`919876543210@${D}`);
  });
  it("keeps emails as they are, in lower case", () => {
    expect(normalizeIdentifier(" Ram@Gmail.com ")).toBe("ram@gmail.com");
  });
});

describe("badMobile", () => {
  it("accepts 10 digits, +91 and emails, rejects 9 or 11 digits", () => {
    expect(badMobile("98765 43210")).toBe(false);
    expect(badMobile("+91 9876543210")).toBe(false);
    expect(badMobile("a@b.com")).toBe(false);
    expect(badMobile("987654321")).toBe(true);
    expect(badMobile("98765432101")).toBe(true);
  });
});
