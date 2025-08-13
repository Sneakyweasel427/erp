import { BaseModel } from 'src/app/core/models/base.model';

export class CategoriesModel extends BaseModel {

  _id: string;
  allowed: boolean;
  name: string;
  order: number;
  parent: number;
  type: string;
  __children: CategoriesModel[];
}

