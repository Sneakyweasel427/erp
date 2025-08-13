import {BaseModel} from '../../../core/models/base.model';

export class ItemInvoiceHistoryModel extends BaseModel {
  invoices: string[];
  itemdata: InvoiceItemData[];
  qtyshipped: number[];
  qtytotal: number;
  _id: InvoiceIdInfo;
}

export interface InvoiceItemData {
  discamt: number;
  qtyshipped: number;
  unitprice: number;
  _id: string;
}

export interface InvoiceIdInfo {
  custname: string;
  custno: string;
  invfiscper: number;
  invfiscyr: number;
}
