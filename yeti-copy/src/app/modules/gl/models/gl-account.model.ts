import { BaseModel } from '../../../core/models/base.model';

export class GlAccountModel extends BaseModel {
  audttime: number;
  audtuser: string;
  balance: number;
  contra: boolean;
  createdby: string;
  createdon: number;
  default: string;
  desc: string;
  report: string;
  rollup: boolean;
  status: string;
  type: string;
  _id: string;
}
