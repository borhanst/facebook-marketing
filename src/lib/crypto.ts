import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto"

/**
 * AES-256-GCM encryption for secrets stored in the database (Facebook page
 * access tokens). Ciphertext is self-describing: "enc:v1:" + base64(iv | tag | data).
 * Values without the prefix are treated as legacy plaintext on read.
 */
const PREFIX = "enc:v1:"
const IV_LENGTH = 12
const TAG_LENGTH = 16

function getKey(): Buffer {
  const raw = process.env.TOKEN_ENCRYPTION_KEY
  if (raw) {
    if (/^[0-9a-f]{64}$/i.test(raw)) return Buffer.from(raw, "hex")
    const decoded = Buffer.from(raw, "base64")
    if (decoded.length === 32) return decoded
    return createHash("sha256").update(raw).digest()
  }
  // Never silently fall back to a guessable key in production.
  if (process.env.NODE_ENV !== "production" && process.env.NEXTAUTH_SECRET) {
    return createHash("sha256").update(process.env.NEXTAUTH_SECRET).digest()
  }
  throw new Error("TOKEN_ENCRYPTION_KEY is required to store encrypted tokens")
}

export function encryptToken(plain: string): string {
  if (!plain) return plain
  if (plain.startsWith(PREFIX)) return plain // already encrypted
  const iv = randomBytes(IV_LENGTH)
  const cipher = createCipheriv("aes-256-gcm", getKey(), iv)
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()])
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64")
}

export function decryptToken(value: string): string {
  if (!value?.startsWith(PREFIX)) return value // legacy plaintext
  const payload = Buffer.from(value.slice(PREFIX.length), "base64")
  const iv = payload.subarray(0, IV_LENGTH)
  const tag = payload.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH)
  const data = payload.subarray(IV_LENGTH + TAG_LENGTH)
  const decipher = createDecipheriv("aes-256-gcm", getKey(), iv)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8")
}
