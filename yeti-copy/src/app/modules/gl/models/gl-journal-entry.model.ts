import { BaseModel } from '../../../core/models/base.model';

export class GlJournalEntryModel extends BaseModel {
  amount: number;
  audttime: number;
  credit: number;
  date: number;
  debit: number;
  desc: string;
  details: AccountDetails[];
  jefiscper: string;
  jefiscyr: string;
  notes: string;
  reference: string;
  source: string;
  sourcedoc: string;
  status: string;
  _id: string;
}

export interface AccountDetails {
  accnt: string;
  amount: number;
  desc: string;
  type?: string;
}
