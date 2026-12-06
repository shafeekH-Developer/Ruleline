import { describe, expect, it } from "@jest/globals";
import { passwordStrength, validatePassword } from "@/lib/validatePassword";

describe("validatePassword", () => {
  it("accepts a strong password", () => {
    expect(validatePassword("Tr0ub4dor&3x")).toBeNull();
    expect(validatePassword("Zebra4Lamp")).toBeNull();
  });

  it("rejects passwords shorter than 8 characters", () => {
    expect(validatePassword("Ab1!")).toBe(
      "Password must be at least 8 characters"
    );
  });

  it("rejects passwords longer than 72 bytes but allows exactly 72", () => {
    expect(validatePassword("Aa1!" + "x".repeat(68))).toBeNull(); // 72 bytes
    expect(validatePassword("Aa1!" + "x".repeat(69))).toBe(
      "Password is too long (maximum 72 bytes)"
    );
  });

  it("counts bytes, not characters, for the length limit", () => {
    // 25 Malayalam letters are 25 characters but 75 bytes.
    expect(validatePassword("അ".repeat(25))).toBe(
      "Password is too long (maximum 72 bytes)"
    );
  });

  it("needs at least 3 kinds of characters", () => {
    const message =
      "Use at least 3 of these: lowercase letter, capital letter, number, symbol";
    expect(validatePassword("alllowercase")).toBe(message);
    expect(validatePassword("abcdefgh1")).toBe(message);
    expect(validatePassword("ABCDEFGH12")).toBe(message);
  });

  it("rejects common passwords, even when decorated", () => {
    const message = "That password is too common. Choose something harder to guess";
    expect(validatePassword("P@ssw0rd")).toBe(message);
    expect(validatePassword("Password1!")).toBe(message);
    expect(validatePassword("Welcome123")).toBe(message);
  });

  it("rejects passwords that contain the name or email", () => {
    const info = { email: "shafeek@example.com", name: "Shafeek Rahman" };
    const message = "Password should not contain your name or email";
    expect(validatePassword("Shafeek#2026x", info)).toBe(message);
    expect(validatePassword("My-Rahman-9Tree", info)).toBe(message);
  });

  it("ignores very short parts of a name", () => {
    expect(validatePassword("Alpha#Bo1x", { name: "Al Bo" })).toBeNull();
  });

  it("does not need personal info to be given", () => {
    expect(validatePassword("Shafeek#2026x")).toBeNull();
  });
});

describe("passwordStrength", () => {
  it("scores an empty password as too weak", () => {
    expect(passwordStrength("")).toEqual({ score: 0, label: "Too weak" });
  });

  it("scores by length and variety", () => {
    expect(passwordStrength("Zebra4Lamp")).toEqual({ score: 2, label: "Okay" });
    expect(passwordStrength("Zebra4Lamp77")).toEqual({ score: 3, label: "Good" });
    expect(passwordStrength("Tr0ub4dor&3x")).toEqual({ score: 4, label: "Strong" });
  });

  it("never rates a password that breaks a rule higher than Weak", () => {
    // Long and varied, but it is just "password" with decoration.
    expect(passwordStrength("Password123!")).toEqual({ score: 1, label: "Weak" });
  });
});