/**
 * naija-validators
 * Validate Nigerian phone numbers, BVN, NIN and NUBAN bank accounts.
 * Zero dependencies. Format checks only. This library never sends data anywhere.
 */

const NETWORK_PREFIXES = {
  MTN: [
    "0803", "0806", "0703", "0706", "0810", "0813",
    "0814", "0816", "0903", "0906", "0913", "0916",
  ],
  Airtel: [
    "0802", "0808", "0708", "0812", "0701",
    "0902", "0907", "0901", "0912",
  ],
  Glo: ["0805", "0807", "0705", "0815", "0811", "0905", "0915"],
  "9mobile": ["0809", "0817", "0818", "0908", "0909"],
};

// Build a lookup from the 3-digit national prefix (without leading 0)
// e.g. "803" -> "MTN", so +234803... and 0803... resolve the same way.
const PREFIX_TO_NETWORK = new Map();
for (const [network, prefixes] of Object.entries(NETWORK_PREFIXES)) {
  for (const prefix of prefixes) {
    PREFIX_TO_NETWORK.set(prefix.slice(1), network);
  }
}

/**
 * Normalize a Nigerian phone number to international +234 format.
 *
 * Accepts forms such as:
 * - "0803 123 4567"
 * - "0803-123-4567"
 * - "+2348031234567"
 * - "+234 803 123 4567"
 * - "2348031234567"
 *
 * @param {unknown} input
 * @returns {string | null} e.g. "+2348031234567", or null if invalid.
 */
export function normalizeNigerianPhone(input) {
  if (typeof input !== "string") return null;

  // Remove spaces, dashes, parentheses and dots, common in typed numbers.
  const cleaned = input.trim().replace(/[\s\-().]/g, "");
  if (cleaned === "") return null;

  let national; // 10 digits, starting with 7, 8 or 9

  if (cleaned.startsWith("+234")) {
    national = cleaned.slice(4);
  } else if (cleaned.startsWith("234")) {
    national = cleaned.slice(3);
  } else if (cleaned.startsWith("0")) {
    national = cleaned.slice(1);
  } else {
    return null;
  }

  if (!/^[789]\d{9}$/.test(national)) return null;

  return `+234${national}`;
}

/**
 * Check whether a value is a valid Nigerian phone number format.
 *
 * @param {unknown} input
 * @returns {boolean}
 */
export function isValidNigerianPhone(input) {
  return normalizeNigerianPhone(input) !== null;
}

/**
 * Detect the original network for a Nigerian phone number from its prefix.
 *
 * Note: because of mobile number portability, the prefix shows the network
 * the number was originally issued by, not necessarily the network it is
 * on today.
 *
 * @param {unknown} input
 * @returns {"MTN" | "Airtel" | "Glo" | "9mobile" | null}
 */
export function detectNetwork(input) {
  const normalized = normalizeNigerianPhone(input);
  if (normalized === null) return null;

  // +234803... -> "803"
  const prefix = normalized.slice(4, 7);
  return PREFIX_TO_NETWORK.get(prefix) ?? null;
}

function isElevenDigits(input) {
  if (typeof input !== "string") return false;
  // Allow spaces and dashes as typed separators, nothing else.
  const cleaned = input.trim().replace(/[\s-]/g, "");
  return /^\d{11}$/.test(cleaned);
}

/**
 * Format check for a Bank Verification Number (BVN): exactly 11 digits.
 * This does not verify identity and does not contact any bank or registry.
 *
 * @param {unknown} input
 * @returns {boolean}
 */
export function isValidBVN(input) {
  return isElevenDigits(input);
}

/**
 * Format check for a National Identification Number (NIN): exactly 11 digits.
 * This does not verify identity and does not contact NIMC or any registry.
 *
 * @param {unknown} input
 * @returns {boolean}
 */
export function isValidNIN(input) {
  return isElevenDigits(input);
}

/**
 * Compute the NUBAN check digit for a Nigerian bank account.
 *
 * Algorithm: take the 3-digit bank code followed by the 9-digit account
 * serial (12 digits in total), multiply by weights 3, 7, 3 repeating,
 * sum the products, then check digit = (10 - (sum mod 10)) mod 10.
 *
 * @param {unknown} bankCode 3-digit bank code, e.g. "058"
 * @param {unknown} serial9 9-digit account serial (first 9 digits of the account number)
 * @returns {number | null} check digit 0-9, or null if inputs are malformed
 */
export function computeNubanCheckDigit(bankCode, serial9) {
  if (typeof bankCode !== "string" || typeof serial9 !== "string") return null;
  if (!/^\d{3}$/.test(bankCode)) return null;
  if (!/^\d{9}$/.test(serial9)) return null;

  const digits = bankCode + serial9;
  const weights = [3, 7, 3];
  let sum = 0;
  for (let i = 0; i < digits.length; i += 1) {
    sum += Number(digits[i]) * weights[i % 3];
  }
  return (10 - (sum % 10)) % 10;
}

/**
 * Validate a 10-digit NUBAN account number against a 3-digit bank code.
 * The 10th digit of the account number must match the computed check digit.
 *
 * @param {unknown} bankCode 3-digit bank code, e.g. "058"
 * @param {unknown} account10 10-digit NUBAN account number
 * @returns {boolean}
 */
export function isValidNubanAccount(bankCode, account10) {
  if (typeof account10 !== "string") return false;
  if (!/^\d{10}$/.test(account10)) return false;

  const expected = computeNubanCheckDigit(bankCode, account10.slice(0, 9));
  if (expected === null) return false;

  return expected === Number(account10[9]);
}
