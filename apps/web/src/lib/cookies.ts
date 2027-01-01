export const LOGGED_IN_COOKIE = 'wiki-logged-in';

const CONSENT_COUNTRIES = [
  'CH',
  'GB',
  'IS',
  'LI',
  'NO',
  'AT',
  'BE',
  'BG',
  'HR',
  'CY',
  'CZ',
  'DK',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HU',
  'IE',
  'IT',
  'LV',
  'LT',
  'LU',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SK',
  'SI',
  'ES',
  'SE'
];

function userRequiresCookieConsent(country: string | undefined) {
  if (process.env.NEXT_PUBLIC_DISABLE_COOKIE_CONSENT == 'true') {
    return false;
  }
  return !country || country === 'XX' || CONSENT_COUNTRIES.includes(country);
}

export default {
  userRequiresCookieConsent
};
