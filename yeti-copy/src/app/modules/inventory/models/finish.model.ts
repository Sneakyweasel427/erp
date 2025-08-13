import { BaseModel } from 'src/app/core/models/base.model';

export class FinishModel extends BaseModel {

  _id: string;
  allowed: boolean;
  name: string;
  order: number;
}
