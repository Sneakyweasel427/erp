import {BaseModel} from '../../../core/models/base.model';

export class LeadListModel extends BaseModel {
  audttime: number;
  audtuser: string;
  description: string;
  leadcount: number;
  listdate: number;
  name: string;
  showcode: string;
  _id: string;
}
