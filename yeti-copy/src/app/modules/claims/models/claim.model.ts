import { BaseModel } from '../../../core/models/base.model';
import { OrderSaleReps } from '../../sales/models/order.model';

export class ClaimModel extends BaseModel {
  _id: string;
  audit: Audit;
  billcontact: Contact;
  claimtotal: number;
  custname: string;
  custno: string;
  dates: Dates;
  description: string;
  fiscper: number;
  fiscyr: number;
  freight_charges: string;
  idgrp: string;
  items: ClaimItem[];
  itemtotal: number;
  linked: { [key: string]: { [key: string]: any } };
  packedby: string;
  replaceContact: Contact;
  resolution: string;
  return_location: string;
  salesreps: OrderSaleReps;
  shipfrom: string;
  shippReplacement: Address;
  shipto: Address;
  shiptrack: string;
  shipvia: string;
  shipviadesc: string;
  status: string;
  type: string;
}

export interface Address {
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  countryISO2: string;
  countryISO3: string;
  county: County;
  email: string;
  fax: string;
  isValid: string;
  location: Location;
  notes: string;
  phone: string;
  plus4code: string;
  precision: string;
  rdi: string;
  shipname: string;
  stateISO: string;
}

export interface Audit {
  created: {
    by: AuditUser;
    date: AuditDate;
  };
  updated: {
    by: AuditUser;
    date: AuditDate;
  };
}

export interface AuditDate {
  absolute: string;
  datetime: string;
  timestamp: number;
}

export interface AuditUser {
  id: string;
  user: string;
}

export interface ClaimItem {
  bucket: string[];
  comments: string;
  damage: string;
  description: string;
  discamt: number;
  discper: number;
  extcost: number;
  extprice: number;
  factor: number;
  instructions: string;
  itemnet: number;
  itemno: string;
  lineno: string;
  location: string;
  notcosted: number;
  pricelist: string;
  priceover: boolean;
  qtyclaim: number;
  qtyshipped: number;
  request: string;
  stockitem: boolean;
  unitprice: number;
  uom: string;
}

export interface Contact {
  name: string;
  email: string;
  phone: string;
  fax: string;
}

export interface County {
  name: string;
  fips: string;
}

export interface Dates {
  document: AuditDate;
  resolution: AuditDate;
}

export interface Location {
  lat: number;
  lon: number;
}
