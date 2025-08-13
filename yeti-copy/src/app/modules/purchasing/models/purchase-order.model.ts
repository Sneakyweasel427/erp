import { BaseModel } from 'src/app/core/models/base.model';
import { ItemModel } from '../../inventory/models';
import { VendorModel } from '../../vendors/models';
import { LineItemModel } from './purchase-order/line-item.model';

export class PurchaseOrderModel extends BaseModel {
    _id: string;
    audttime: number;
    audtuser: string;
    backordnet: number;
    backordtotal: number;
    billcontact: POContact;
    billloc: string;
    billto: POBillTo;
    comments: string;
    description: string;
    discamt: number;
    discper: number;
    exparvdate: number;
    fob: string;
    idgrp: string;
    items: LineItemModel[];
    itemtotal: number;
    placedby: string;
    podate: number;
    pofiscper: number;
    pofiscyr: number;
    ponet: number;
    ponumber: string;
    pototal: number;
    reference: string;
    shipcontact: POContact;
    shiploc: string;
    shipto: POShipTo;
    statdate: number;
    status: string;
    tags: string[];
    taxamt: number;
    template: string;
    terms: string;
    type: string;
    vendname: string;
    vendno: string;
    vendor: POVendorAddress;
    vendorcontact: POContact;
    orderno: string;
    custname: string;   
    custno: string;

    constructor() {
        super();

        const contact = { name: '', email: '', phone: '' };
        const address = { address: '', city: '', state: '', zip: '', country: '', notes: '', rdi: null, isValid: '' };

        this.type = '';
        this.billloc = '';
        this.billto = { ...address, email: '', fax: '' };
        this.billcontact = contact;
        this.shiploc = '';
        this.shipto = { ...address, shipname: '', email: '', fax: '', phone: '' };
        this.shipcontact = contact;
        this.items = [];
        this.vendno = '';
        this.vendname = '';
        this.vendor = { ...address, email: '', fax: '', phone: '' };
        this.vendorcontact = contact;
        this.idgrp = '';
        this.terms = '';
        this.itemtotal = 0;
        this.pototal = 0;
        this.discper = 0;
        this.discamt = 0;
        this.taxamt = 0;
        this.orderno = '';
        this.custname = '';   
        this.custno = '';
    }

    hydrate(value: { [key: string]: any }): this {
        super.hydrate(value);

        this.items = this.items.map(item => new LineItemModel().hydrate(item));

        return this;
    }

    addItem(item: ItemModel, value?: Partial<LineItemModel>) {
        const venditmno = item.vendors.find(vend => vend.vendorid === this.vendno).venditemno;

        if (!venditmno) {
            console.error('This item is not available from selected vendor');
        }

        const lineItem = new LineItemModel().hydrate({
            itemno: item._id,
            cookbookid: item.cookbookid || '',
            description: value?.description || item.fullname,
            location: value?.location || this.shiploc,
            stockitem: item.settings.stocking,
            qtyorder: +value?.qtyorder || 1,
            qtytransit: 0,
            qtyreceived: 0,
            qtybackord: +value?.qtyorder || 1,
            uom: 'each',
            factor: 1,
            unitprice: +value?.unitprice >= 0 ? +value?.unitprice : item.defaultprice,
            priceover: +value?.unitprice !== item.defaultprice,
            discper: 0,
            comments: '',
            instructions: '',
            venditmno
        });

        this.addLineItem(lineItem);

        return lineItem;
    }

    addLineItem(lineItem: LineItemModel) {
        this.items.unshift(lineItem);
        this.updateTotals();
    }

    insertLineItem(index:number, lineItem: LineItemModel) {
        this.items.splice(index, 0, lineItem);
        this.updateTotals(); 
    }

    removeLineItem(lineItem: LineItemModel) {
        const index = this.items.findIndex((x) => x.itemno === lineItem.itemno);
        this.items.splice(index, 1);
        this.updateTotals();
    }

    cancelLineItem(lineItem: LineItemModel) {
        const index = this.items.findIndex((x) => x.itemno === lineItem.itemno);
        this.items[index].qtybackord = 0;
        if (this.items[index].qtyreceived !== 0 && this.items[index].qtyorder > this.items[index].qtyreceived) {
            this.items[index].qtyorder = this.items[index].qtyreceived;
        }
        this.updateTotals();
    }

    updateTotals() {
        let itemtotal = 0;

        this.items.forEach(item => {
            if (!item.lineno) {
                itemtotal += Number(item.qtyorder) * Number(item.unitprice);
            } else {
                itemtotal += (Number(item.qtybackord) + Number(item.qtytransit) + Number(item.qtyreceived)) * Number(item.unitprice);
            }
        });

        this.itemtotal = itemtotal;

        if (this.discper > 0) {
            this.discamt = (this.itemtotal * this.discper) / 100;
        }

        this.ponet = itemtotal - this.discamt;
        this.pototal = this.ponet + this.taxamt;
    }

    setOrderDiscount(type: 'percent' | 'amount', value: number) {
        if (type === 'percent') {
            this.discper = value;
            this.discamt = (this.itemtotal * this.discper) / 100;
        }
        if (type === 'amount') {
            this.discper = 0;
            this.discamt = value;
        }

        this.ponet = this.itemtotal - this.discamt;
        this.pototal = this.ponet + this.taxamt;
    }

    changeVendor(vendor: VendorModel) {
      this.vendno = vendor._id;
      this.vendname = vendor.vendname;
      this.vendor = vendor.address;
      this.vendorcontact = { name: '', email: '', phone: '' };
    }

    setVendor(vendor: VendorModel) {
        this.vendno = vendor._id;
        this.vendname = vendor.vendname;
        this.vendor = vendor.address;
        this.vendorcontact = { name: '', email: '', phone: '' };
        this.items = [];
    }

    removeVendor() {
        this.vendno = '';
        this.vendname = '';
        this.vendor = { address: '', city: '', state: '', zip: '', country: '', notes: '', rdi: null, isValid: '', email: '', fax: '', phone: '' };
        this.vendorcontact = { name: '', email: '', phone: '' };
        this.items = [];
    }
}

interface POContact {
    email: string;
    name: string;
    phone: string;
}

interface POBillTo {
    address: string;
    city: string;
    country: string;
    email?: string;
    fax?: string;
    isValid: string;
    notes: string;
    rdi: string;
    state: string;
    zip: string;
}

interface POShipTo {
    address: string;
    city: string;
    country: string;
    email?: string;
    fax?: string;
    isValid: string;
    notes: string;
    phone?: string;
    rdi: string;
    shipname: string;
    state: string;
    zip: string;
}

interface POVendorAddress {
    address: string;
    city: string;
    country: string;
    email?: string;
    fax?: string;
    isValid: string;
    notes: string;
    phone?: string;
    rdi: string;
    state: string;
    zip: string;
}
