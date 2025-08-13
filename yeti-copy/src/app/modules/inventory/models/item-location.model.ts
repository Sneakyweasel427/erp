import { BaseModel } from 'src/app/core/models/base.model';

export class ItemLocationModel extends BaseModel {

  _id: string;
  description: string;
  active: boolean;
  reserved: string;
  type: string;
  default: boolean;
  contact: {
    email: string;
    phone: string;
    name: string;
  };
  location: {
    address: string;
    city: string;
    country: string;
    email: string;
    fax: string;
    phone: string;
    state: string;
    zip: string;
  };
  zones: Zones[];
}

export interface Zones {
  zone: string;
  description: string;
}
