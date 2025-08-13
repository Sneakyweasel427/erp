export interface CountryPhoneCode {
  name: string;
  dial_code: string;
  code: string;
}

export interface Country {
  countryName: string;
  iso2: string;
  iso3: string;
  topLevelDomain: string;
  FIPS: string;
  isoNumeric: string;
  geoNameID: string;
  continent: string;
  capital: string;
  timezone: string;
  currency: string;
  languageCodes: Array<string>;
  area: number;
  internetHosts: number;
  internetUsers: number;
  mobilePhones: number;
  landlinePhones: number;
  gdp: number;
  states: Array<CountryState>;
  dialCode: DialCode;
}
export interface CountryState {
  code: string;
  name: string;
}
export interface DialCode {
  e164: string;
  areaCodes: Array<string>;
}

