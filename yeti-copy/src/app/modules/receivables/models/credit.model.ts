import { BaseModel } from '../../../core/models/base.model';
import { Contact, Exemption, InvoiceRepsCommission, Misc } from './invoice.model';
import { LineItemModel } from '../../sales/models';
import { Address } from 'src/app/shared/components/form-address/form-address.component';
import { ShipAddress } from '../../sales/models/order.model';

export class CreditModel extends BaseModel {
  _id: string;
  audtuser: string;
  custno: string;
  custname: string;
  idgrp: string;
  status: string;
  statdate: number;
  crddate: number;
  invdate: number;
  shpdate: number;
  shpno: string;
  invno: string;
  crdsent: number;
  billto: Address;
  billcontact: Contact;
  shipto: ShipAddress;
  shipcontact: Contact;
  salesreps: InvoiceRepsCommission;
  pricelist: string;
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
  items: CreditItemModel[];
  misc: CreditMiscModel[];
  itemtotal: number;
  discper: number;
  discamt: number;
  misctotal: number;
  creditnet: number;
  taxamt: number;
  credittotal: number;
  shipfrom: string;
  crdfiscyr: number;
  crdfiscper: number;
  exemption: Exemption;
  amtbalavail: number;
  applytoinvoice: boolean;
  refundable: boolean;
}

export class CreditItemModel extends BaseModel {
  bucket: [];
  comments: string;
  crdtype: string;
  description: string;
  discamt: number;
  discper: number;
  extcost: number;
  extprice: number;
  factor: number;
  instructions: ""
  itemnet: number;
  itemno: string;
  lineno: string;
  location: string;
  pricelist: string;
  priceover: boolean;
  qtybackord: number;
  qtyreturn: number;
  qtyshipped: number;
  stockitem: boolean;
  unitprice: number;
  uom: string;
}

export class CreditMiscModel extends BaseModel {
  lineno: string;
  miscno: string;
  description: string;
  extprice: number;
  topay: number;
  chargeonce: boolean;
  type: string;
  value: number;
}
