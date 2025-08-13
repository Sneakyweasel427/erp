import { BaseModel } from 'src/app/core/models/base.model';

export class CommissionClassModel extends BaseModel {

  _id: string;
  externalId: string;
  stdcommbase: number;
  stdcommpct: number;
}