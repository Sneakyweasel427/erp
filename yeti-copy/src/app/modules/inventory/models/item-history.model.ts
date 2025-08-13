import { BaseModel } from 'src/app/core/models/base.model';

export class ItemHistoryModel extends BaseModel {
  cost: number;
  date: number;
  docid: string;
  document: string;
  factor: number;
  itemno: string;
  location: string;
  price: number;
  qty: number;
  qtyoh: number;
  reference: string;
  type: string;
  uom: string;
}
