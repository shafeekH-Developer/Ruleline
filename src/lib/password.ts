import { hash, verify } from "@node-rs/argon2";

// Argon2id settings (OWASP-recommended minimum).
// @node-rs/argon2 uses Argon2id by default.
const OPTIONS = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

export function hashPassword(password: string): Promise<string> {
  return hash(password, OPTIONS);
}

export async function verifyPassword(
  passwordHash: string,
  password: string
): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    // Malformed hash or other error: treat as "wrong password".
    return false;
  }
}

// Used when the email doesn't exist, so a login for an unknown email
// takes about as long as one for a real account (stops email guessing).
let dummyHash: string | null = null;

export async function burnPasswordCheck(password: string): Promise<void> {
  dummyHash ??= await hash("not-a-real-password", OPTIONS);
  await verifyPassword(dummyHash, password);
}