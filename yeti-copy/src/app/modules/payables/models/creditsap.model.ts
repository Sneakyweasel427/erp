import { BaseModel } from 'src/app/core/models/base.model';

export class CreditApModel extends BaseModel {
  _id: string;
  amtbalavail: number;
  audttime: number;
  audtuser: string;
  amount: number;
  billdate: number;
  billno: string;
  crdfiscper: number;
  crdfiscyr: number;
  createdby: string;
  createdon: number;
  creditdate: number;
  creditnet: number;
  creditno: string;
  credittotal: number;
  description: string;
  discamt: number;
  discper: number;
  distribution: Distribution[];
  idgrp: string;
  podate: number;
  ponumber: string;
  recdate: number;
  recno: string;
  remitto: string;
  status: string;
  taxamt: number;
  terms: string;
  type: string;
  taxreporting: TaxReporting;
  vendname: string;
  vendno: string;
}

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
