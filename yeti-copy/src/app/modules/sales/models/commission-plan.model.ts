import { BaseModel } from '../../../core/models/base.model';

export class CommissionPlanModel extends BaseModel {
  _id: string;
  description: string;
  externalId: string;
  default: boolean;
}

