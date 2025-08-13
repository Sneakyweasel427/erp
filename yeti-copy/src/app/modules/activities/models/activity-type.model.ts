import { BaseModel } from 'src/app/core/models/base.model';

export class ActivityTypeModel extends BaseModel {
  _id: string;
  desc: string;
  active: boolean;
}

