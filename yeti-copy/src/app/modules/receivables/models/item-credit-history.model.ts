import {BaseModel} from '../../../core/models/base.model';

export class ItemCreditHistoryModel extends BaseModel {
  credits: string[];
  itemdata: CreditItemData[];
  qtyreturn: number[];
  qtytotal: number;
  _id: CreditIdInfo;
}

export interface CreditItemData {
  discamt: number;
  qtyreturn: number;
  unitprice: number;
  _id: string;
}

export interface CreditIdInfo {
  custname: string;
  custno: string;
  crdfiscper: number;
  crdfiscyr: number;
}
