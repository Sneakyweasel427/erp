import {BaseModel} from '../../../core/models/base.model';

export class TradeshowModel extends BaseModel {
  dates: {
    from: number;
    to: number;
  };
  desc: string;
  leadsListNo: string;
  location: {
    lat: number;
    lon: number;
    radius: number;
  };
  networkId: string;
  numbering: {
    orders: {
      autoincrement: number;
      prefix: string;
    }
  };
  scanProviderId: string;
  _id: string;
}
