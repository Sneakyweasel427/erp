import { BaseModel } from 'src/app/core/models/base.model';

export class CustomerGroupModel extends BaseModel {

  _id: string;
  allowed: boolean;
  description: string;
}
