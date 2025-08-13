import { BaseModel } from 'src/app/core/models/base.model';
import { ShipPalletModel, ShipUnitModel } from './commecrial-invoice/ship-unit.model';
import { LineItemModel, PurchaseReceiptMiscModel } from './purchase-receipt/line-item.model';

export class PurchaseReceiptModel extends BaseModel {
    _id: string;
    audttime: number;
    audtuser: string;
    billloc: string;
    comments: string;
    description: string;
    discamt: number;
    discper: number;
    fob: string;
    idgrp: string;
    items: LineItemModel[];
    itemtotal: number;
    reference: string;
    shiploc: string;
    statdate: number;
    recdate: number;
    invdate: number;
    status: string;
    taxamt: number;
    terms: string;
    vendname: string;
    vendno: string;
    misc: PurchaseReceiptMiscModel[];
    invno: string;
    shpno: string;
    invoiceno: string;
    recfiscyr: number;
    recfiscper: number;
    enteredby: string;
    misctotal: number;
    recnet: number;
    rectotal: number;
    vendor: PRVendorAddress;
    vendorcontact: PRContact;
    billto: PRBillTo;
    billcontact: PRContact;
    shipto: PRShipTo;
    shipcontact: PRContact;
    exparvdate: number;
    shipunits: ShipUnitModel[];
    pallets: ShipPalletModel[];

    constructor() {
        super();

        this.items = [];
        this.misc = [];
    }

    hydrate(value: { [key: string]: any }): this {
        super.hydrate(value);
        this.items = this.items.map(item => new LineItemModel().hydrate(item));
    
        return this;
    }
     
}

interface PRVendorAddress {
    address: string;
    city: string;
    country: string;
    email: string;
    fax: string;
    isValid: string;
    notes: string;
    phone: string;
    rdi: string;
    state: string;
    zip: string;
}

interface PRBillTo {
    address: string;
    city: string;
    country: string;
    email: string;
    fax: string;
    isValid: string;
    notes: string;
    rdi: string;
    state: string;
    zip: string;
}

interface PRShipTo {
    address: string;
    city: string;
    country: string;
    email: string;
    fax: string;
    isValid: string;
    notes: string;
    phone: string;
    rdi: string;
    shipname: string;
    state: string;
    zip: string;
}
interface PRContact {
    email: string;
    name: string;
    phone: string;
}
