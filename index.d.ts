export type NigerianNetwork = "MTN" | "Airtel" | "Glo" | "9mobile";

/**
 * Normalize a Nigerian phone number to international +234 format.
 * Accepts 0803..., +234803..., 234803..., with spaces or dashes.
 * Returns null if the input is not a valid Nigerian phone number format.
 */
export declare function normalizeNigerianPhone(input: unknown): string | null;

/** Check whether a value is a valid Nigerian phone number format. */
export declare function isValidNigerianPhone(input: unknown): boolean;

/**
 * Detect the original network from the number prefix.
 * Because of number portability, this is the network the number was
 * originally issued by, not necessarily its current network.
 * Returns null for invalid numbers or unknown prefixes.
 */
export declare function detectNetwork(input: unknown): NigerianNetwork | null;

/**
 * Format check for a BVN: exactly 11 digits.
 * This does not verify identity.
 */
export declare function isValidBVN(input: unknown): boolean;

/**
 * Format check for a NIN: exactly 11 digits.
 * This does not verify identity.
 */
export declare function isValidNIN(input: unknown): boolean;

/**
 * Compute the NUBAN check digit from a 3-digit bank code and the
 * 9-digit account serial. Returns null if inputs are malformed.
 */
export declare function computeNubanCheckDigit(
  bankCode: unknown,
  serial9: unknown,
): number | null;

/**
 * Validate a 10-digit NUBAN account number against a 3-digit bank code.
 */
export declare function isValidNubanAccount(
  bankCode: unknown,
  account10: unknown,
): boolean;
