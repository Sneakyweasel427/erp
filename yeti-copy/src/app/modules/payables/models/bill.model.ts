import { BaseModel } from '../../../core/models/base.model';

export interface Distribution {
  glaccount: string;
  description: string;
  glaccountDesc: string;
  amount: number;
  lineno: string;
  gldesc: string;
  discamt: number;
  taxamt: number;
  linenet: number;
}

export interface TaxReporting {
  class: string;
  amount: number;
}

export interface DueDates {
  amtdue: number;
  amount: number;
  duedate: number;
}

export class BillModel extends BaseModel {
  audttime: number;
  audtuser: string;
  amtbaldue: number;
  billno: string;
  billdate: number;
  billfiscyr: number;
  billfiscper: number;
  billnet: number;
  billtotal: number;
  createdby: string;
  createdon: number;
  description: string;
  duedates: DueDates[];
  distribution: Distribution[];
  discper: number;
  discamt: number;
  idgrp: string;
  ponumber: string;
  podate: number;
  remitto: string;
  recno: string;
  recdate: number;
  status: string;
  terms: string;
  type: string;
  taxamt: number;
  taxreporting: TaxReporting;
  vendname: string;
  vendno: string;
  _id: string;
}
