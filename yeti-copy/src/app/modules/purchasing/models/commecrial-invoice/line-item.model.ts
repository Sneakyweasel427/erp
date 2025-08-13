import { BaseModel } from 'src/app/core/models/base.model';

export class LineItemModel extends BaseModel {
    comments: string;
    description: string;
    instructions: string;
    discamt: number;
    discper: number;
    extprice: number;
    factor: number;
    itemno: string;
    lineno: string;
    location: string;
    priceover: boolean;
    qtyorder: number;
    qtyinvoiced: number;
    qtyoutstanding: number;
    stockitem: boolean;
    uom: string;
    venditmno: string;
    vendno: string;
    ponumber: string;
    polineno: string;
    unitprice: number;
    sample: boolean;
    qtyreceived: number;
}
