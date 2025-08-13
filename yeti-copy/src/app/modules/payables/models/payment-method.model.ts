import { BaseModel } from 'src/app/core/models/base.model';


export class PaymentMethodModel extends BaseModel {
  _id: string;
  active: boolean;
  description: string;
  usepg: boolean;
}
