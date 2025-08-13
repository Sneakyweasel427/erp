import { BaseModel } from '../../../core/models/base.model';

export class SettingsModel extends BaseModel {
  freightcharges: LabelValue[];
  statuses: LabelValue[];
  types: LabelValue[];
  itemClassOptions: LabelValue[];
  nmfcOptions: LabelValue[];
}

export interface LabelValue {
  label: string;
  value: any;
}
