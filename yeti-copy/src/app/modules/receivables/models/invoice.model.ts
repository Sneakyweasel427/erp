import { BaseModel } from '../../../core/models/base.model';
import { Address } from 'src/app/shared/components/form-address/form-address.component';
import { BillAddress, Expiration, ShipAddress } from '../../sales/models/order.model';

export class InvoiceModel extends BaseModel {
  _id: string;
  items: InvoiceItemModel[];
  misc: Misc[];
  audtuser: string;
  audttime: number;
  custno: string;
  custname: string;
  idgrp: string;
  status: string;
  invsent: number;
  type: string;
  interestday: number;
  statdate: number;
  invdate: number;
  shpdate: number;
  orddate: number;
  shpno: string;
  ordno: string;
  billto: Address;
  billcontact: Contact;
  shipto: ShipAddress;
  shipcontact: Contact;
  pricelist: string;
  shipfrom: string;
  ponumber: string;
  terms: string;
  reference: string;
  fob: string;
  shipvia: string;
  shipviadesc: string;
  description: string;
  comments: string;
  instructions: string;
  shiptrack: string;
  distribution: [];
  taxamt: number;
  discper: number;
  salesreps: InvoiceRepsCommission;
  itemtotal: number;
  discamt: number;
  misctotal: number;
  invoicenet: number;
  invoicetotal: number;
  amtbaldue: number;
  ccattached: CCAttached;
  duedates: DueDates;
  exemption: Exemption;
}

export interface Misc {
  lineno: string;
  miscno: string;
  description: string;
  extprice: number;
  topay: number;
  chargeonce: boolean;
  type: string;
  value: number;
}

export interface Contact {
  name: string;
  title: string;
  email: string;
  phone: string;
}

export interface InvoiceRepsCommission {
  commission: number;
  reps: InvoiceSaleRep[];
}

export interface InvoiceSaleRep {
  repcode: string;
  percentage: number;
  subrepcode: string;
}

export interface CCAttached {
  type: string;
  holderName: string;
  number: string;
  expiration: Expiration;
  cardReference: string;
  billingAddress: BillAddress;
}

export interface DueDates {
  amtdue: number;
  amount: number;
  duedate: number;
}

export interface Exemption {
  pass: boolean;
  msg: string;
  exemptionid: string;
}

export class InvoiceItemModel extends BaseModel {
  lineno: string;
  itemno: string;
  packedbox: number;
  cookbookid: string;
  description: string;
  pricelist: string;
  location: string;
  stockitem: boolean;
  qtyorder: number;
  qtyshipped: number;
  qtybackord: number;
  qtypacking: number;
  factor: number;
  uom: string;
  unitprice: number;
  priceover: boolean;
  extprice: number;
  discper: number;
  discamt: number;
  itemnet: number;
  leadtime: string;
  comments: string;
  instructions: string;
}
