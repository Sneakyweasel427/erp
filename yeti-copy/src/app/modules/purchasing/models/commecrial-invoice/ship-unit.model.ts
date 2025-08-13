import { BaseModel } from 'src/app/core/models/base.model';

export class ShipUnitModel extends BaseModel {
    unit: string;
    sscc: string;
    shiptrack: string;
    weight: number;
    width: number;
    length: number;
    height: number;
    items: ShipUnitItemModel[];
    carton: {
        qty: number;
        sku: string;
        desc: string;
        origin: string;
    };
}

export class ShipUnitItemModel extends BaseModel {
    itemno: string;
    lineno: string;
    ponumber: string;
    polineno: string;
    description: string;
    qty: number;
    location: string;
}

export class ShipPalletModel extends BaseModel {
    unit: string;
    sscc: string;
    shiptrack: string;
    weight: number;
    width: number;
    length: number;
    height: number;
    boxes: string[];
}