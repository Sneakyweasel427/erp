import { BaseModel } from 'src/app/core/models/base.model';

export class ActivityTopicModel extends BaseModel {
  _id: string;
  description: string;
  parent: string;
  allowed: boolean;
}

