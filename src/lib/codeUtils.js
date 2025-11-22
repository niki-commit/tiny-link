import { customAlphabet } from "nanoid";

const ALPHANUM =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

// Validate code matches 6-8 alphanumeric characters
export function isValidCode(code) {
  return typeof code === "string" && /^[A-Za-z0-9]{6,8}$/.test(code);
}

// Generate code with a random length of 6, 7 or 8 characters
export function generateCode() {
  const lengths = [6, 7, 8];
  const len = lengths[Math.floor(Math.random() * lengths.length)];
  const gen = customAlphabet(ALPHANUM, len);
  return gen();
}
