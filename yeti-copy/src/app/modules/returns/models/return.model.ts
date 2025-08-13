import { BaseModel } from '../../../core/models/base.model';

export class ReturnModel extends BaseModel {
  _id: string;
  freightcharges: string;
  custno: string;
  linked: LinkedDocument;
  // tslint:disable-next-line:variable-name
  return_location: string;
  shipunits: ReturnShipUnitModel[];
  items: ReturnItem[];
  custname: string;
  custcontact: Contact;
  pickup: Pickup;
  shipping: Shipping;
  status: string;
  returnno: string;
  type: string;
  dates: RMADates;
  externalid: string;
  audit: Audit;
}

export class ReturnShipUnitModel extends BaseModel {
  unit: string;
  weight: number;
  length: number;
  height: number;
  width: number;
}

export interface Address {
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

export interface Audit {
  created: AuditDetail;
  updated: AuditDetail;
}

export interface AuditDetail {
  by: User;
  date: Date;
}

export interface Contact {
  name: string;
  phone: string;
  email: string;
  details: string;
}

export interface County {
  name: string;
  fips: string;
}

export interface Date {
  absolute: string;
  datetime: string;
  timestamp: number;
}

export interface DocumentInfo {
  id: string;
  ponumber?: string;
  date: Date;
}

export interface ReturnItem {
  bucket: any[];
  comments: string;
  damage: string;
  description: string;
  discamt: number;
  discper: number;
  extcost: number;
  extprive: number;
  factor: number;
  instructions: string;
  itemnet: number;
  itemno: string;
  lineno: string;
  location: string;
  notcosted: number;
  pricelist: string;
  priceover: boolean;
  qtyreceived: number;
  qtyreturn: number;
  qtyshipped: number;
  request: string;
  stockitems: boolean;
  unitprice: number;
  uom: string;
}

export interface LinkedDocument {
  invoice: DocumentInfo;
  shipment: DocumentInfo;
  order: DocumentInfo;
}

export interface Location {
  lat: number;
  lon: number;
}

export interface Pickup {
  address: Address;
  contact: Contact;
  time: string;
  days: string;
  onpallet: string;
  havedock: string;
  liftgaterequired: boolean;
}

export interface RMADates {
  document: Date;
  startdate: Date;
}

export interface Shipping {
  shipvia: string;
  shipviadesc: string;
  shipmethod: string;
  shiptrack: string;
}

export interface User {
  id: string;
  user: string;
}


