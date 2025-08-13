import { BaseModel } from 'src/app/core/models/base.model';

import { AddressBookContact } from '../../address-book/components/address-book/address-book.component';

export interface VendorAddress {
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
  fax: string;
  email: string;
  web: string;
  rdi: string;
  notes: string;
  isValid: string;
}

export interface VendorGLProcessing {
  accountset: string;
  glaccount: string;
  bankid: string;
  gldesc: string;
}

export interface VendorTaxReporting {
  type: string;
  taxid: string;
  idtype: string;
  class: string;
}

export interface VendorPurchasing {
  usereordermodel: boolean;
  leadtime: number;
  orderinterval: number;
  shiptime: number;
}

export interface VendorPayment {
  terms: string;
  creditlimit: number;
}

export interface VendorStats {
  amtbaldue: number;
  amtprepaid: number;
  cntopeninv: number;
  cntprepinv: number;
  cntpaidinv: number;
  daystopay: number;
  avgdayspay: number;
  amtinvpay: number;
  cntpay: number;
  dateinvhi: number;
  datebalhi: number;
  dateinvhilast: number;
  datebalhilast: number;
  datelastac: number;
  datelastinv: number;
  datelastcrd: number;
  datelastdbt: number;
  datelastpay: number;
  datelastdsc: number;
  datelastadj: number;
  idinvhi: string;
  idinvhilast: string;
  amtinvhi: number;
  amtbalhi: number;
  amtinvhilast: number;
  amtbalhilast: number;
  amtlastinv: number;
  amtlastcrd: number;
  amtlastdbt: number;
  amtlastpay: number;
  amtlastdsc: number;
  amtlastadj: number;
}

export interface VendorContact {
  name: string;
  phone: string;
  fax: string;
  email: string;
}

export class VendorModel extends BaseModel {
  _id: string;
  audtuser: string;
  audttime: number;
  vendname: string;
  issupplier: boolean;
  idgrp: string;
  glprocessing: VendorGLProcessing;
  taxreporting: VendorTaxReporting;
  remitto: string;
  status: string;
  statdate: number;
  datelastmn: number;
  address: VendorAddress;
  contact: VendorContact;
  addressbook: AddressBookContact[];
  idcust: string;
  payment: VendorPayment;
  purchasing: VendorPurchasing;
  datestart: number;
  notes: string;
  type: string;
  stats: VendorStats;
}

