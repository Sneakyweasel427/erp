import { BaseModel } from 'src/app/core/models/base.model';

export class MaterialModel extends BaseModel {
  _id: string;
  name: string;
  parent: number;
}
