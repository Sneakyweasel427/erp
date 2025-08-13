import { BaseModel } from '../../../core/models/base.model';

export class ItemOpenOrdersModel extends BaseModel {
    _id: string
    custname: string;
    custno: string;
    expshiptime: number;
    itemno: string;
    location: string;
    ordtime: number;
    ponumber: string;
    qtybackord: number;
    reference: string;
    status: string;
    type: string;
}

