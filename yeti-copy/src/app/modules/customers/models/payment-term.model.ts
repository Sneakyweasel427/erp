import { BaseModel } from 'src/app/core/models/base.model';

export class PaymentTermModel extends BaseModel {
  _id: string;
  active: boolean;
  allowed: boolean;
  description: 'string';
  duetype: number;
  multipay: boolean;
  payments: {
    pctdue: number;
    duedays: number;
  }[];
}
