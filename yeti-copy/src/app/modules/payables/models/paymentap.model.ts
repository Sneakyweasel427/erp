import { BaseModel } from 'src/app/core/models/base.model';
import { Address } from '../../../shared/components/form-address/form-address.component';

export class PaymentApModel extends BaseModel {
  _id: string;
  unapplied: number;
  vendname: string;
  vendno: string;
  amount: number;
  amounttotal: number;
  audttime: number;
  audtuser: string;
  bankcode: string;
  billingAddress: Address;
  bills: [{ amount: number; billid: string; billno: string; ponumber: string;}];
  checkid: string;
  createdby: string;
  createdon: number;
  credits: [{crdno: string; amount: number}];
  date: number;
  discamt: number;
  discper: number;
  document: string;
  method: string;
  misc: MiscCharge[];
  notes: string;
  payments: [{ recno: string, amount: number }];
  payto: string;
  purchases: [{ amount: number, ponumber: string, unapplied: number }];
  reconciled: boolean;
  reference: number;
  status: string;
  type: string;
}

export interface MiscCharge {
  amount: number;
  description: string;
  glaccount: string;
  glaccountDesc: string;
}
