import { BaseModel } from 'src/app/core/models/base.model';

export class SettingsDashboardModel extends BaseModel {
  filter: string;
  limit: number;
  sort: string;
  title: string;
}
