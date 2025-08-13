import { BaseModel } from 'src/app/core/models/base.model';

export class CompanyStatusModel extends BaseModel {

  _id: string;
  active: boolean;
  allowed: boolean;
  description: string;
  skipValidation: boolean;
}
