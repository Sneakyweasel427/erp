import { BaseModel } from 'src/app/core/models/base.model';

export class LineItemModel extends BaseModel {
  lineno: string;
  itemno: string;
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
