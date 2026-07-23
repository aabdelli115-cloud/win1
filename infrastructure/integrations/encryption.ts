import "server-only";

import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const TAG_LENGTH = 16;
const KEY_DERIVATION_SALT = "winmax-integrations-v1";

function deriveKey(): Buffer {
  const secret = process.env.INTEGRATIONS_ENCRYPTION_KEY?.trim();

  if (!secret || secret.length < 32) {
    throw new Error(
      "INTEGRATIONS_ENCRYPTION_KEY must be set with at least 32 characters in .env.local",
    );
  }

  return scryptSync(secret, KEY_DERIVATION_SALT, 32);
}

/** Encrypts a plaintext secret for storage in Postgres. */
export function encryptSecret(plaintext: string): string {
  const key = deriveKey();
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return Buffer.concat([iv, tag, encrypted]).toString("base64");
}

/** Decrypts a stored secret — server-only, never expose result to the client. */
export function decryptSecret(ciphertext: string): string {
  const key = deriveKey();
  const buffer = Buffer.from(ciphertext, "base64");

  if (buffer.length < IV_LENGTH + TAG_LENGTH + 1) {
    throw new Error("Invalid encrypted secret payload");
  }

  const iv = buffer.subarray(0, IV_LENGTH);
  const tag = buffer.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
  const encrypted = buffer.subarray(IV_LENGTH + TAG_LENGTH);

  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString(
    "utf8",
  );
}

/** Masks a secret for safe display in the dashboard. */
export function maskSecret(value: string, visibleChars = 4): string {
  if (value.length <= visibleChars) {
    return "••••••••";
  }
  return `••••••••${value.slice(-visibleChars)}`;
}

/** SHA-256 hash for API key / webhook secret verification. */
export function hashSecret(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/** Constant-time comparison for hashed secrets. */
export function verifySecretHash(value: string, hash: string): boolean {
  const computed = hashSecret(value);
  const a = Buffer.from(computed, "utf8");
  const b = Buffer.from(hash, "utf8");

  if (a.length !== b.length) {
    return false;
  }

  return timingSafeEqual(a, b);
}

/** Generates a cryptographically secure API key. */
export function generateApiKey(): { fullKey: string; prefix: string } {
  const random = randomBytes(24).toString("base64url");
  const prefix = random.slice(0, 8);
  const fullKey = `wm_${prefix}_${random.slice(8)}`;
  return { fullKey, prefix };
}

/** Generates a webhook signing secret. */
export function generateWebhookSecret(): string {
  return `whsec_${randomBytes(32).toString("base64url")}`;
}
