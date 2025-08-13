import { BaseModel } from '../../../core/models/base.model';

export class BankModel extends BaseModel {
  account: string;
  active: boolean;
  address: {
    address: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  audttime: number;
  audtuser: string;
  balance: number;
  glprocessing: {
    glaccount: string;
  };
  method: string[];
  name: string;
  routing: string;
  type: string;
  _id: string;
}
