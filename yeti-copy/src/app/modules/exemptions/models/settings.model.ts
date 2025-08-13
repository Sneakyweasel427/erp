// tslint:disable:variable-name

import { BaseModel } from '../../../core/models/base.model';
import { ReasonModel } from './reason.model';
import { SettingsDashboardModel } from '../../settings/models';

export class SettingsModel extends BaseModel {
  dashboards: SettingsDashboardModel[];
  reasons_exempt: ReasonModel[];
  reasons_invalid: ReasonModel[];
  _id: string;
}
