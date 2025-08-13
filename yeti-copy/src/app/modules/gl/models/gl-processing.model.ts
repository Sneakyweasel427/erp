import { BaseModel } from 'src/app/core/models/base.model';

export class GlProcessingModel extends BaseModel {
  audttime: number;
  audtuser: string;
  default: boolean;
  desc: string;
  setid: string;
  settings: [];
  source: string;
  status: string;
  accounts: {
    credits: string;
    discounts: string;
    prepayments: string;
    receivable: string;
    returns: string;
    writeoff: string;
  };
}
