import { BaseModel } from '../../../core/models/base.model';

export class ReceiptModel extends BaseModel {
  _id: string;
  amount: number;
  amounttotal: number;
  audttime: number;
  audtuser: string;
  bankid: number; // TODO: check if is bankcode or bankid
  billingAddress: BillingAddress;
  createdby: string;
  createdon: number;
  credits: Credit[];
  customer: string; // this is customer id
  custname: string;
  date: number;
  discamt: number;
  discper: number;
  document: string;
  invoices: Invoice[];
  method: string;
  notes: string;
  orders: Order[];
  payments: Payment[];
  payto: string;
  reconciled: boolean;
  reference: string;
  type: string;
  unapplied: number;
}

export interface BillingAddress {
  country: string;
  city: string;
  state: string;
  address: string;
  zip: string;
}

export interface Credit {
  crdno: string;
  amount: number;
}

export interface Invoice {
  amount: number;
  invno: string;
  ordno: string;
}

export interface Order {
  amount: number;
  ordno: string;
  unapplied: number;
}

export interface Payment {
  recno: string;
  amount: number;
  orders?: ReceiptOrder[];
}

export interface ReceiptOrder {
  ordno: string;
  amount: number;
}
