import { BaseModel } from 'src/app/core/models/base.model';

export class LineItemModel extends BaseModel {
    comments: string;
    description: string;
    discamt: number;
    discper: number;
    extprice: number;
    factor: number;
    instructions: string;
    itemnet: number;
    itemno: string;
    lineno: string;
    location: string;
    priceover: boolean;
    qtyreceived: number;
    stockitem: boolean;
    unitprice: number;
    unitcost: number;
    uom: string;
    venditmno: string;
    ponumber: string;
    polineno: string;
    qtyinvoiced: number;
    qtyoutstanding: number;
    vendno: string;
    vendor: string;
}

export class PurchaseReceiptMiscModel extends BaseModel {
    ponumber: string;
    miscno: string;
    description: string;
    value: number;
}

export class PurchaseMiscModel extends BaseModel {
    _id: string;
    description: string;
    value: number;
}

  export class ItemPurchaseOrderModel extends BaseModel {
        _id: string;
        vendno: string;
        vendname: string;
        ponumber: string;
        podate: number;
        itemno: string;
        polineno: string;
        description: string;
        stockitem: boolean;
        qtyorder: number;
        qtybackord: number;
        qtytransit: number;
        factor: number;
        uom: string;
        unitprice: number;
        priceover: boolean;
        discper: number;
        comments: string;
        instructions: string;
        location: string;
        exparvdate: number;
        qtyoutstand: number;
        itemcomplete: number;
        eta: number;
        shipment: PoShipment[];
        venditmno: string;
  }
  export class PoShipment extends BaseModel {
    cinumber: string;
    container: string;
    invoiceno: string;
  }