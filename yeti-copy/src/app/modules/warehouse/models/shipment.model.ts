import { BaseModel } from '../../../core/models/base.model';

export class ShipmentModel extends BaseModel {
  audtuser: string;
  billcontact: Contact;
  billto: Address;
  bol: Bol;
  canceltime: number;
  ccattached: CCInfo;
  comments: string;
  custname: string;
  custno: string;
  description: string;
  discamt: number;
  discper: number;
  exemption: Exemption;
  expshiptime: number;
  fob: string;
  freightcharges: FreightCharges;
  gsin: string;
  idgrp: string;
  instructions: string;
  invnumber: string;
  invtime: number;
  items: ShipmentItemModel[];
  itemtotal: number;
  misc: Misc[];
  misctotal: number;
  ordno: string;
  ordtime: number;
  packedby: string;
  packtime: number;
  pallets: ShipPalletModel[];
  ponumber: string;
  pricelist: string;
  reference: string;
  salereps: SaleReps;
  salestax: SalesTax;
  shipcontact: Contact;
  shipfrom: string;
  shipnet: number;
  shipto: Address;
  shiptotal: number;
  shiptrack: string;
  shipunits: ShipUnitModel[];
  shipvia: string;
  shipviadesc: string;
  shpfiscper: number;
  shpfiscyr: number;
  shptime: number;
  statdate: number;
  status: string;
  taxamt: number;
  terms: string;
  _id: string;
}

interface Address {
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
  fax?: string;
  email: string;
  rdi: string;
  notes: string;
  isValid: string;
  plus4code: string;
  location: Location;
  county: County;
  precision: string;
  countryISO3: string;
  countryISO2: string;
  stateISO: string;
}

interface Bol {
  billto: string;
  bolnumber: string;
  bolrequired: boolean;
  carrier: string;
  feeterms: string;
  freightterms: string;
  info: string;
  itemclass: string;
  nmfc: string;
  pallets: number;
  ponumber: string;
  qprice: number;
  quote: string;
  weight: number;
}

interface CCDate {
  month: number;
  year: number;
}

interface CCInfo {
  type: string;
  holderName: string;
  number: string;
  expiration: CCDate;
}

interface Contact {
  name: string;
  phone: string;
  email: string;
}

interface County {
  name: string;
  fips: string;
}

interface Exemption {
  pass: boolean;
  msg: string;
  exemptionid: string;
}

interface FreightCharges {
  available: boolean;
  basecharge: string;
  freightdiscounts: string;
  freighttotal: string;
  rebates: string;
  surcharges: string;
  taxes: string;
}

interface Location {
  lat: number;
  lon: number;
}

interface Misc {
  chargeonce: boolean;
  description: string;
  extprice: number;
  lineno: string;
  miscno: string;
}

interface Reps {
  percentage: number;
  repcode: string;
  subrepcode: string;
}

interface SaleReps {
  commission: number;
  reps: Reps[];
}

interface SalesTax {
  chargeSalestax: boolean;
}

export class ShipUnitModel extends BaseModel {
  carton: ShipUnitCarton;
  height: string;
  items: ShipUnitItemModel[];
  labelzpl: string;
  length: string;
  shiptrack: string;
  sscc: string;
  unit: string;
  weight: string;
  width: string;
}

interface ShipUnitCarton {
  qty: number;
  sku: string;
  desc: string;
  origin: string;
}

export class ShipUnitItemModel extends BaseModel {
  description: string;
  itemno: string;
  lineno: string;
  qty: number;
}

interface ShipmentBox {
  [key: string]: number;
}

export class ShipmentItemModel extends BaseModel {
  boxes: ShipmentBox;
  comments: string;
  description: string;
  discamt: number;
  discper: number;
  extprice: number;
  factor: number;
  instructions: string;
  itemnet: number;
  itemno: string;
  lineno: string;
  location: string;
  pricelist: string;
  priceover: boolean;
  qtybackord: number;
  qtytoship: number;
  stockitem: boolean;
  unitprice: number;
  uom: string;
}

export class ShipPalletModel extends BaseModel {
  unit: string;
  sscc: string;
  shiptrack: string;
  weight: number;
  width: number;
  length: number;
  height: number;
  boxes: string[];
}
