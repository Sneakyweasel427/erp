import { BaseModel } from 'src/app/core/models/base.model';

export class ShipmentOptionModel extends BaseModel {
  _id: string;
  description: string;
  default: boolean;
  options: {
      miscno: string;
      description: string;
  }[];
  auto: {
      miscno: string;
      type: string;
      value: number;
      rules: { [key: string]: any }[];
  }[];
}
