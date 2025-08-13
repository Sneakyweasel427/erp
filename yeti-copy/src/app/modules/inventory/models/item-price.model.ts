import { BaseModel } from 'src/app/core/models/base.model';

export class ItemPriceModel extends BaseModel {

  _id: string;
  dateend: number;
  datestart: number;
  description: string;
  priceby: number;
}
