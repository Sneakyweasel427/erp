import { BaseModel } from 'src/app/core/models/base.model';
import { Address } from 'src/app/shared/components/form-address/form-address.component';
import { AddressBookContact } from 'src/app/modules/address-book/components/address-book/address-book.component';
import { CreditCardModel } from 'src/app/shared/models';

export interface CustomerOptions {
  taxId: string;
  taxexempt: string;
  allowbo: boolean;
  partialship: boolean;
  shipvia: string;
  shipfrom: string;
  shipviadesc: string;
  shipservices: CustomerShipServices[];
  communication: string;
  exemptionrequired: boolean;
  shipmethod: string;
}

export interface CustomerShipServices {
  account: ShipServiceAcct;
  references: ShipServiceRefs[];
  service: string;
}

export interface ShipServiceAcct {
  accountno: string;
  country: string;
  zipcode: string;
}

export interface ShipServiceRefs {
  code: string;
  value: string;
}

export interface CustomerPayment {
  ccsaved: CreditCardModel[];
  terms: string;
  creditlimit: number;
  pricelist: string;
  discount: number;
}

export interface CustomerCredit {
  cbnumber: string;
  cbdate: number;
  ratings: CustomerCreditRating[];
}

export interface CustomerCreditRating {
  date?: number;
  filedby?: string;
  rating: string;
}

export interface CustomerSaleReps {
  commission: number;
  reps: CustomerSaleRep[];
}

export interface CustomerSaleRep {
  repcode: string;
  percentage: number;
  subrepcode: string;
  commval: number;
  commplanid: string;
  itmes: CustomerRepItem[];
}
export interface CustomerRepItem {
  itemno: number;
  lineno: string;
  commclassid: string;
  commval: number;
  commper: number;
}

export interface CustomerStats {
  amtbaldue: number;
  amtprepaid: number;
  cntopeninv: number;
  cntprepinv: number;
  cntpaidinv: number;
  daystopay: number;
  avgdayspay: number;
  amtinvpay: number;
  dateinvhi: number;
  datebalhi: number;
  dateinvhilast: number;
  datebalhilast: number;
  datelastac: number;
  datelastinv: number;
  datelastcrd: number;
  datelastord: number;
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
  datelaststmt: number;
  laststmt: string;
  amtlaststmt: number;
}

export interface CustomerGlProcessing {
  accountset: string;
  interestprofile: string;
}

export interface ImportExport {
  import: string;
  export: string;
}

export interface CustomerEDIConnection {
  allowCreateNewShipment: boolean;
  allowIncrementalExportInventory: boolean;
  alwaysFullExportInventory: boolean;
  autoRejectItemsNotFound: boolean;
  connector: string;
  customerSSC: boolean;
  documents: {
    incoming: string[],
    outgoing: string[]
  };
  loadPartnerInstance: {
    inventory: ImportExport,
    invoice: ImportExport,
    order: ImportExport,
    orderack: ImportExport,
    orderchange: ImportExport,
    orderchangesack: ImportExport,
    shipment: ImportExport
  };
  partnerid: string;
  useEDI: boolean;
  vendorid: string;
}

export interface CustomerLock {
  timestamp: {
    $date: {
      $numberLong: string;
    }
  };
  urserId: {
    $oid: string
  };
  userName: string;
}

export class CustomerModel extends BaseModel {
  _id: string;
  audtuser: string;
  custname: string;
  idgrp: string;
  status: string;
  statdate: number;
  datestart: number;
  datelastmn: number;
  audttime: number;
  idven: string;
  addressbook: AddressBookContact[];
  billing: Address;
  notes: string;
  type: string;
  options: CustomerOptions;
  payment: CustomerPayment;
  creditratings: CustomerCredit;
  salereps: CustomerSaleReps;
  stats: CustomerStats;
  ediconnection: CustomerEDIConnection;
  glprocessing: CustomerGlProcessing;
  _lock: CustomerLock;
  dba: string;
}
