export interface SmartyStreetsCheckResult {
  address: string;
  city: string;
  countryISO2: string;
  countryISO3: string;
  county: {
    fips: string;
    name: string;
  };
  location: {
    lat: number;
    long: number;
  };
  notes: string;
  plus4code: string;
  precision: string;
  rdi: string;
  state: string;
  stateISO: string;
  zip: string;
}
