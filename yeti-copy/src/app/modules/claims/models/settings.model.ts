import { BaseModel } from '../../../core/models/base.model';

export class SettingsModel extends BaseModel {
    types: LabelValue[];
    request: ClaimRequests;
    statuses: LabelValue[];
    resolutions: ClaimResolutions[];
}

export interface ClaimRequests {
    items: LabelValue[];
    misc: LabelValue[];
}

export interface LabelValue {
    label: string;
    value: any;
}

export interface ClaimResolutions {
  value: string;
  label: string;
  return: boolean;
}
