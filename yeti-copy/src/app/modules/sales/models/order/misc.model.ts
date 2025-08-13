import { BaseModel } from '../../../../core/models/base.model';

export class OrderMiscModel extends BaseModel {
  lineno: string;
  miscno: string;
  description: string;
  extprice: number;
  topay: number;
  chargeonce: boolean;
  type: string;
  value: number;
  auto: boolean;
  qty: number;
}
