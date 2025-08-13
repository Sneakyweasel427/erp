import { BaseModel } from 'src/app/core/models/base.model';

export class LineItemModel extends BaseModel {
    cookbookid: string;
    comments: string;
    description: string;
    discamt: number;
    discper: number;
    exparvdate: number;
    extprice: number;
    factor: number;
    instructions: string;
    itemnet: number;
    itemno: string;
    lineno: string;
    location: string;
    priceover: boolean;
    qtybackord: number;
    qtyorder: number;
    qtyreceived: number;
    qtytransit: number;
    stockitem: boolean;
    unitprice: number;
    uom: string;
    venditmno: string;
    vendno: string;
    vendor: string;
}
