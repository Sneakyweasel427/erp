import { BaseModel } from '../../../core/models/base.model';

export class DashboardModel extends BaseModel {
  title: string;
  type: string;
  data: number | object[] | [[string, number]];
  link: string;
  rowspan: number;
  colspan: number;
  options: object;
}
