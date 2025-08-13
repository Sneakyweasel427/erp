import { BaseModel } from 'src/app/core/models/base.model';

export class SalesTerritoryModel extends BaseModel {
    _id: string;
    commission: number;
    country: string;
    csrcode: string;
    description: string;
    groups: string[];
    repcode: string;
    state: string;
    subrepcode: string;
    target: number;
    zipinput: string;
    ziplist: string[];
}
