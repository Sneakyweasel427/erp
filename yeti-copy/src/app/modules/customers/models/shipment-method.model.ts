import { BaseModel } from 'src/app/core/models/base.model';

export class ShipmentMethodModel extends BaseModel {
  _id: string;
  description: string;
  type: string;
  placeholder: boolean;
  default?: boolean;
  service?: ShipMethodService;
  freightprogram?: string;
}

export interface ShipMethodService {
  id: string;
  settings?: ShipMethodServiceSetting;
}

export interface ShipMethodServiceSetting {
  servicelevel: string;
}
