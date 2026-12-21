import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeNigerianPhone,
  isValidNigerianPhone,
  detectNetwork,
  isValidBVN,
  isValidNIN,
  computeNubanCheckDigit,
  isValidNubanAccount,
} from "../index.js";

describe("normalizeNigerianPhone", () => {
  test("accepts local 0 format", () => {
    assert.equal(normalizeNigerianPhone("08031234567"), "+2348031234567");
  });

  test("accepts +234 format", () => {
    assert.equal(normalizeNigerianPhone("+2348031234567"), "+2348031234567");
  });

  test("accepts 234 format without plus", () => {
    assert.equal(normalizeNigerianPhone("2348031234567"), "+2348031234567");
  });

  test("accepts spaces", () => {
    assert.equal(normalizeNigerianPhone("0803 123 4567"), "+2348031234567");
    assert.equal(normalizeNigerianPhone("+234 803 123 4567"), "+2348031234567");
    assert.equal(normalizeNigerianPhone("  0803 123 4567  "), "+2348031234567");
  });

  test("accepts dashes and parentheses", () => {
    assert.equal(normalizeNigerianPhone("0803-123-4567"), "+2348031234567");
    assert.equal(normalizeNigerianPhone("(0803) 123 4567"), "+2348031234567");
  });

  test("accepts numbers starting with 7, 8 and 9 after the trunk", () => {
    assert.equal(normalizeNigerianPhone("07051234567"), "+2347051234567");
    assert.equal(normalizeNigerianPhone("09051234567"), "+2349051234567");
  });

  test("rejects too short and too long numbers", () => {
    assert.equal(normalizeNigerianPhone("0803123456"), null);
    assert.equal(normalizeNigerianPhone("080312345678"), null);
    assert.equal(normalizeNigerianPhone("+234803123456"), null);
    assert.equal(normalizeNigerianPhone("+23480312345678"), null);
  });

  test("rejects numbers not starting with 7, 8 or 9", () => {
    assert.equal(normalizeNigerianPhone("06031234567"), null);
    assert.equal(normalizeNigerianPhone("01031234567"), null);
    assert.equal(normalizeNigerianPhone("+2346031234567"), null);
  });

  test("rejects other country codes and bare national numbers", () => {
    assert.equal(normalizeNigerianPhone("+254712345678"), null);
    assert.equal(normalizeNigerianPhone("8031234567"), null);
  });

  test("rejects non-strings, empty and letters", () => {
    assert.equal(normalizeNigerianPhone(""), null);
    assert.equal(normalizeNigerianPhone(null), null);
    assert.equal(normalizeNigerianPhone(undefined), null);
    assert.equal(normalizeNigerianPhone(8031234567), null);
    assert.equal(normalizeNigerianPhone({}), null);
    assert.equal(normalizeNigerianPhone("0803abc4567"), null);
  });
});

describe("isValidNigerianPhone", () => {
  test("true for valid formats", () => {
    assert.equal(isValidNigerianPhone("08031234567"), true);
    assert.equal(isValidNigerianPhone("+234 905 123 4567"), true);
  });

  test("false for invalid formats", () => {
    assert.equal(isValidNigerianPhone("12345"), false);
    assert.equal(isValidNigerianPhone(null), false);
  });
});

describe("detectNetwork", () => {
  test("detects MTN prefixes", () => {
    for (const p of ["0803", "0806", "0703", "0706", "0810", "0813", "0814", "0816", "0903", "0906", "0913", "0916"]) {
      assert.equal(detectNetwork(`${p}1234567`), "MTN", p);
    }
  });

  test("detects Airtel prefixes", () => {
    for (const p of ["0802", "0808", "0708", "0812", "0701", "0902", "0907", "0901", "0912"]) {
      assert.equal(detectNetwork(`${p}1234567`), "Airtel", p);
    }
  });

  test("detects Glo prefixes", () => {
    for (const p of ["0805", "0807", "0705", "0815", "0811", "0905", "0915"]) {
      assert.equal(detectNetwork(`${p}1234567`), "Glo", p);
    }
  });

  test("detects 9mobile prefixes", () => {
    for (const p of ["0809", "0817", "0818", "0908", "0909"]) {
      assert.equal(detectNetwork(`${p}1234567`), "9mobile", p);
    }
  });

  test("works with +234 format", () => {
    assert.equal(detectNetwork("+2348031234567"), "MTN");
    assert.equal(detectNetwork("+234 805 123 4567"), "Glo");
  });

  test("returns null for unknown prefix", () => {
    assert.equal(detectNetwork("09991234567"), null);
    assert.equal(detectNetwork("07991234567"), null);
  });

  test("returns null for invalid numbers", () => {
    assert.equal(detectNetwork("123"), null);
    assert.equal(detectNetwork(null), null);
    assert.equal(detectNetwork(""), null);
  });
});

describe("isValidBVN", () => {
  test("accepts exactly 11 digits", () => {
    assert.equal(isValidBVN("12345678901"), true);
    assert.equal(isValidBVN("12345 678901"), true);
    assert.equal(isValidBVN("12345-678901"), true);
  });

  test("rejects wrong lengths", () => {
    assert.equal(isValidBVN("1234567890"), false);
    assert.equal(isValidBVN("123456789012"), false);
    assert.equal(isValidBVN(""), false);
  });

  test("rejects letters and non-strings", () => {
    assert.equal(isValidBVN("1234567890a"), false);
    assert.equal(isValidBVN(12345678901), false);
    assert.equal(isValidBVN(null), false);
    assert.equal(isValidBVN(undefined), false);
  });
});

describe("isValidNIN", () => {
  test("accepts exactly 11 digits", () => {
    assert.equal(isValidNIN("12345678901"), true);
    assert.equal(isValidNIN("1234 567 8901"), true);
  });

  test("rejects wrong lengths, letters and non-strings", () => {
    assert.equal(isValidNIN("1234567890"), false);
    assert.equal(isValidNIN("123456789012"), false);
    assert.equal(isValidNIN("abcdefghijk"), false);
    assert.equal(isValidNIN(12345678901), false);
    assert.equal(isValidNIN(null), false);
  });
});

describe("NUBAN", () => {
  // Verified example 1, worked by hand:
  // bank code "058", serial "012345678" gives digits 0 5 8 0 1 2 3 4 5 6 7 8
  // weights 3,7,3 repeating: 0,35,24, 0,7,6, 9,28,15, 18,49,24
  // sum = 215, sum mod 10 = 5, check = (10 - 5) mod 10 = 5
  // so the full account number is "0123456785".
  test("verified example 1: bank 058, serial 012345678, check 5", () => {
    assert.equal(computeNubanCheckDigit("058", "012345678"), 5);
    assert.equal(isValidNubanAccount("058", "0123456785"), true);
    assert.equal(isValidNubanAccount("058", "0123456784"), false);
  });

  // Verified example 2, worked by hand:
  // bank code "011", serial "000001457" gives digits 0 1 1 0 0 0 0 0 1 4 5 7
  // weights 3,7,3 repeating: 0,7,3, 0,0,0, 0,0,3, 12,35,21
  // sum = 81, sum mod 10 = 1, check = (10 - 1) mod 10 = 9
  // so the full account number is "0000014579".
  test("verified example 2: bank 011, serial 000001457, check 9", () => {
    assert.equal(computeNubanCheckDigit("011", "000001457"), 9);
    assert.equal(isValidNubanAccount("011", "0000014579"), true);
    assert.equal(isValidNubanAccount("011", "0000014570"), false);
  });

  // Verified example 3, worked by hand:
  // bank code "033", serial "123456789" gives digits 0 3 3 1 2 3 4 5 6 7 8 9
  // weights 3,7,3 repeating: 0,21,9, 3,14,9, 12,35,18, 21,56,27
  // sum = 225, sum mod 10 = 5, check = (10 - 5) mod 10 = 5
  test("verified example 3: bank 033, serial 123456789, check 5", () => {
    assert.equal(computeNubanCheckDigit("033", "123456789"), 5);
    assert.equal(isValidNubanAccount("033", "1234567895"), true);
  });

  test("same account can be valid for one bank and invalid for another", () => {
    assert.equal(isValidNubanAccount("058", "0123456785"), true);
    assert.equal(isValidNubanAccount("011", "0123456785"), false);
  });

  test("rejects malformed bank codes", () => {
    assert.equal(computeNubanCheckDigit("58", "012345678"), null);
    assert.equal(computeNubanCheckDigit("0580", "012345678"), null);
    assert.equal(computeNubanCheckDigit("abc", "012345678"), null);
    assert.equal(computeNubanCheckDigit(58, "012345678"), null);
    assert.equal(isValidNubanAccount("58", "0123456785"), false);
  });

  test("rejects malformed serials and accounts", () => {
    assert.equal(computeNubanCheckDigit("058", "01234567"), null);
    assert.equal(computeNubanCheckDigit("058", "0123456789"), null);
    assert.equal(computeNubanCheckDigit("058", "01234567a"), null);
    assert.equal(computeNubanCheckDigit("058", null), null);
    assert.equal(isValidNubanAccount("058", "012345678"), false);
    assert.equal(isValidNubanAccount("058", "01234567855"), false);
    assert.equal(isValidNubanAccount("058", "012345678a"), false);
    assert.equal(isValidNubanAccount("058", 123456785), false);
    assert.equal(isValidNubanAccount("058", null), false);
  });
});
