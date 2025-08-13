import { BaseModel } from 'src/app/core/models/base.model';

export class GlTrialBalanceReportModel extends BaseModel {
  income: number;
  lines: TrialBalanceLine[];
  outofbalance: number;
  totalcr: number;
  totaldr: number;
  _id: string;
}

export interface TrialBalanceLine {
  balance: number;
  credit: number;
  date: number;
  day: number;
  debit: number;
  default: string;
  desc: string;
  month: number;
  report: string;
  rollup: number;
  type: string;
  year: number;
  _id: string;
}
