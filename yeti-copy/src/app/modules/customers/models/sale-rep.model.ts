import { BaseModel } from 'src/app/core/models/base.model';

export interface SubRep {
  email: string;
  name: string;
  subrepcode: string;
}

export class SaleRepModel extends BaseModel {
  _id: string;
  address: string;
  audtuser: string;
  city: string;
  company: string;
  country: string;
  email: string;
  fax: string;
  firstname: string;
  lastname: string;
  phone: string;
  sendreports: boolean;
  sendupdates: boolean;
  statdate: number;
  state: string;
  status: string;
  subreps: SubRep[];
  target: number;
  type: string;
}
