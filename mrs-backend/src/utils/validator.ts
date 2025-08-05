import { parsePhoneNumberFromString, AsYouType, CountryCode } from 'libphonenumber-js';

export function validateAndDeduplicate(numbers: string[]) {
  const validSet = new Set<string>();
  const invalid: string[] = [];

  for (const raw of numbers) {
    const trimmed = raw.trim();
    if (/^\+\d{10,15}$/.test(trimmed)) {
      // Already valid E.164
      validSet.add(trimmed);
    } else if (/^\d{11,15}$/.test(trimmed)) {
      // International number, convert to +...
      validSet.add('+' + trimmed);
    } else {
      invalid.push(raw);
    }
  }

  return {
    validNumbers: [...validSet],
    invalidNumbers: invalid,
  };
}

// Validate and format to E.164
export function toE164(num: string, defaultCountry: CountryCode = 'US') {
  try {
    const phone = parsePhoneNumberFromString(num, defaultCountry);
    if (phone && phone.isValid()) {
      return phone.number; // E.164 format
    } else {
      // Try to format as E.164 if possible
      const formatted = new AsYouType(defaultCountry).input(num);
      const phone2 = parsePhoneNumberFromString(formatted, defaultCountry);
      if (phone2 && phone2.isValid()) {
        return phone2.number;
      }
    }
  } catch (e) {}
  return num; // fallback to original if cannot format
} 