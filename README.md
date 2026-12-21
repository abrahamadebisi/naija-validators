# naija-validators

Validate Nigerian phone numbers, BVN, NIN and NUBAN bank accounts in JavaScript. Zero dependencies, plain ESM, Node 18 or newer, with TypeScript declarations included.

This library does format checks only, on your own machine. It never sends data anywhere: no network calls, no tracking, nothing leaves the process.

## Install

```bash
npm install naija-validators
```

Or copy `index.js` into your project. It has no dependencies.

## Usage

```js
import {
  normalizeNigerianPhone,
  isValidNigerianPhone,
  detectNetwork,
  isValidBVN,
  isValidNIN,
  computeNubanCheckDigit,
  isValidNubanAccount,
} from "naija-validators";

normalizeNigerianPhone("0803 123 4567");   // "+2348031234567"
normalizeNigerianPhone("+2348051234567");  // "+2348051234567"
normalizeNigerianPhone("12345");           // null

isValidNigerianPhone("09051234567");       // true

detectNetwork("08031234567");              // "MTN"
detectNetwork("08051234567");              // "Glo"
detectNetwork("09991234567");              // null

isValidBVN("12345678901");                 // true
isValidBVN("12345");                       // false
isValidNIN("12345678901");                 // true

computeNubanCheckDigit("058", "012345678");        // 5
isValidNubanAccount("058", "0123456785");          // true
isValidNubanAccount("058", "0123456784");          // false
```

## API

| Function | Input | Returns |
| --- | --- | --- |
| `normalizeNigerianPhone(input)` | `0803...`, `+234803...` or `234803...`, spaces and dashes allowed | `+234...` string, or `null` |
| `isValidNigerianPhone(input)` | Same formats as above | `boolean` |
| `detectNetwork(input)` | Nigerian phone number | `"MTN"`, `"Airtel"`, `"Glo"`, `"9mobile"` or `null` |
| `isValidBVN(input)` | String | `true` if exactly 11 digits |
| `isValidNIN(input)` | String | `true` if exactly 11 digits |
| `computeNubanCheckDigit(bankCode, serial9)` | 3-digit bank code, 9-digit serial | Check digit `0` to `9`, or `null` |
| `isValidNubanAccount(bankCode, account10)` | 3-digit bank code, 10-digit account number | `boolean` |

All functions accept `unknown` input and return `null` or `false` for non-strings and malformed values instead of throwing.

## How NUBAN validation works

A NUBAN account number is 10 digits: a 9-digit serial plus a check digit. The check digit is computed from the 3-digit bank code followed by the 9-digit serial (12 digits in total), using weights 3, 7, 3 repeating. The check digit is `(10 - (sum mod 10)) mod 10`. This catches most typing mistakes before you send money or save a payout account. It does not prove the account exists or belongs to anyone.

## Caveats

- **BVN and NIN checks are format only.** `isValidBVN` and `isValidNIN` only confirm the value is 11 digits. They do not verify identity, do not confirm the number was issued, and do not contact any bank, NIMC, or registry. For real identity verification, use a licensed verification provider and follow their rules.
- **Network detection is by prefix.** Because of mobile number portability, a number can move to a different network. `detectNetwork` returns the network the prefix was originally issued to (MTN, Airtel, Glo or 9mobile), not a guarantee of the current network.
- **A valid format is not a real account or a reachable phone.** These checks catch malformed input early. They cannot confirm that a phone line is active or that a bank account is open.

## Privacy

Everything runs locally. The library makes no network requests and stores nothing. Still, treat BVN and NIN values as sensitive personal data in your own application: collect them only when you need them, protect them at rest, and never log them.

## Tests

```bash
npm test
```

Tests use the built-in Node test runner (`node:test`). No dev dependencies.

## License

MIT. Copyright (c) 2026 Abraham Adebisi.
