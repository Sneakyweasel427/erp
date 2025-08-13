import { BaseModel } from 'src/app/core/models/base.model';
import { Address } from 'src/app/shared/components/form-address/form-address.component';
import { LineItemModel } from './order/line-item.model';
import { OrderMiscModel } from './order/misc.model';
import { ItemModel } from '../../inventory/models';
import { CustomerModel } from '../../customers/models';
import { MiscChargeModel } from './misc-charge.model';
import { Audit } from 'src/app/core/models/audit.model';
import {CreditCardModel} from '../../../shared/models';

export class OrderModel extends BaseModel {
  _id: string;
  approvedtime: number;
  audit: Audit;
  audttime: number; // TODO: DEPRECATED: use audit instead
  audtuser: string;  // TODO: DEPRECATED: use audit instead
  custno: string;
  custname: string;
  idgrp: string;
  type: string;
  template: string;
  status: string;
  state: string;
  statdate: number;
  ordtime: number;
  expshiptime: number;
  canceltime: number;
  ordfiscyr: number;
  ordfiscper: number;
  billto: Address;
  billcontact: Contact;
  shipto: ShipAddress;
  shipcontact: Contact;
  tracking: Tracking;
  salereps: OrderSaleReps;
  pricelist: string;
  ponumber: string;
  terms: string;
  reference: string;
  fob: string;
  description: string;
  comments: string;
  instructions: string;
  items: LineItemModel[];
  misc: OrderMiscModel[];
  itemtotal: number;
  discper: number;
  discamt: number;
  misctotal: number;
  ordernet: number;
  taxamt: number;
  ordertotal: number;
  backordnet: number;
  backordtotal: number;
  ccattached: CCAttached;
  shipfrom: string;
  snoozeUntil: number;
  tags: string[];
  project: Project;
  shipping: Shipping;
  exemption: Exemption;
  autoHold: boolean;
  salestax: Salestax;
  function: string;
  orderHFC: boolean;
  _lock: OrderLock;
  vendorpo: string[];

  constructor() {
    super();

    const contact = { name: '', email: '', phone: '', title: '', fax: '' };
    const address = { address: '', city: '', state: '', zip: '', country: '', phone: '', fax: '', email: '', notes: '', web: '', rdi: null, isValid: '' };

    this.billto = address;
    this.shipto = { ...address, shipname: '' };
    this.billcontact = contact;
    this.shipcontact = contact;
    this.items = [];
    this.misc = [];
    this.custno = '';
    this.custname = '';
    this.idgrp = '';
    this.pricelist = '';
    this.shipfrom = '';
    this.terms = '';
    this.itemtotal = 0;
    this.misctotal = 0;
    this.ordertotal = 0;
    this.discper = 0;
    this.discamt = 0;
    this.taxamt = 0;
    this.shipping = {
      shipvia: '',
      shipviadesc: '',
      shipmethod: ''
    };
    this.salereps = {
      commission: 0,
      commtotal: 0,
      reps: []
    };
    this.orderHFC = false;
    this.vendorpo = [];
    this.ccattached = {
      internalref: '',
      type: '',
      holderName: '',
      number: '',
      expiration: {
        month: 0,
        year: 0
      },
      cardonfile: '',
      cardReference: '',
      billingAddress: {
        address: '',
        city: '',
        state: '',
        zip: '',
        country: '',
      }
    };
  }

  hydrate(value: { [key: string]: any }): this {
    super.hydrate(value);

    this.items = this.items.map(item => new LineItemModel().hydrate(item));
    this.misc = this.misc.map(misc => new OrderMiscModel().hydrate(misc));

    return this;
  }

  addItem(item: ItemModel, value?: Partial<LineItemModel>) {
    const lineItem = new LineItemModel().hydrate({
      itemno: item._id,
      cookbookid: item.cookbookid || '',
      description: value?.description || item.fullname,
      pricelist: this.pricelist,
      location: value?.location || this.shipfrom,
      stockitem: item.settings.stocking,
      qtyorder: +value?.qtyorder || 1,
      qtyshipped: 0,
      qtybackord: +value?.qtyorder || 1,
      uom: 'each',
      factor: 1,
      unitprice: +value?.unitprice || item.defaultprice,
      priceover: +value?.unitprice !== item.defaultprice,
      discper: 0,
      leadtime: '',
      comments: '',
      instructions: ''
    });

    if (item.price) {
      item.price.forEach((productPricing: ItemModel['price'][0]) => {
        if (productPricing.pricelist === this.pricelist) {
          lineItem.pricelist = productPricing.pricelist;
          lineItem.unitprice = value?.unitprice || productPricing.price;
          lineItem.uom = productPricing.uom;
          lineItem.factor = productPricing.factor;
        }
      });
    }

    this.addLineItem(lineItem);

    return lineItem;
  }

  addLineItem(lineItem: LineItemModel) {
    this.items.unshift(lineItem);
    this.updateOrderTotals();
  }

  removeLineItem(lineItem: LineItemModel) {
    const index = this.items.findIndex((x) => x.itemno === lineItem.itemno);
    this.items.splice(index, 1);
    this.updateOrderTotals();
  }

  cancelLineItem(lineItem: LineItemModel) {
    const index = this.items.findIndex((x) => x.itemno === lineItem.itemno);
    this.items[index].qtybackord = 0;
    if (this.items[index].qtyshipped !== 0 && this.items[index].qtyorder > this.items[index].qtyshipped) {
      this.items[index].qtyorder = this.items[index].qtyshipped;
    }
    this.updateOrderTotals();
  }

  updateOrderTotals() {
    let itemtotal = 0;
    let misctotal = 0;

    this.items.forEach(item => {
      if (!item.lineno) {
        itemtotal += Number(item.qtyorder) * Number(item.unitprice);
      } else {
        itemtotal += (Number(item.qtybackord) + Number(item.qtypacking) + Number(item.qtyshipped)) * Number(item.unitprice);
      }
    });
    this.misc.forEach(misc => {
      if (misc.type === 'percent') {
        misctotal += Number(itemtotal) * (Number(misc.value) / 100);
      } if (misc.type === 'quantity') {
        misctotal += Number(misc.value)*Number(misc.qty);
      } else {
        misctotal += Number(misc.value);
      }
    });

    this.itemtotal = itemtotal;
    this.misctotal = misctotal;

    if (this.discper > 0) {
      this.discamt = (this.itemtotal * this.discper) / 100;
    }

    this.ordernet = itemtotal + misctotal - this.discamt;
    this.ordertotal = this.ordernet + this.taxamt;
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

    this.ordernet = this.itemtotal + this.misctotal - this.discamt;
    this.ordertotal = this.ordernet + this.taxamt;
  }

  checkIfItemExists(item: ItemModel) {
    for (const i in this.items) {
      if (item._id === this.items[i].itemno) {
        return true;
      }
    }
    return false;
  }

  setCustomer(customer: CustomerModel) {
    this.custno = customer._id;
    this.custname = customer.custname;
    this.idgrp = customer.idgrp;
    this.shipfrom = customer.options.shipfrom;
    this.pricelist = customer.payment.pricelist;
    this.discper = customer.payment.discount || 0;
    this.terms = customer.payment.terms;

    this.shipping.shipvia = customer.options.shipvia;
    this.shipping.shipviadesc = customer.options.shipviadesc;
    this.shipping.shipmethod = customer.options.shipmethod;
    

    this.salereps.commission = customer.salereps.commission || 0;
    this.salereps.reps = customer.salereps.reps || [];

    this.billto.address = customer.billing.address;
    this.billto.country = customer.billing.country;
    this.billto.city = customer.billing.city;
    this.billto.state = customer.billing.state.trim();
    this.billto.zip = customer.billing.zip;
    this.billto.rdi = customer.billing.rdi;
    this.billto.notes = customer.billing.notes;
    this.billto.isValid = customer.billing.isValid || '';
    this.billto.phone = customer.billing.phone;
    this.billto.fax = customer.billing.fax;
    this.billto.email = customer.billing.email;

    this.billcontact.name = customer.addressbook[0]?.firstname + ' ' + customer.addressbook[0]?.lastname;
    this.billcontact.phone = (customer.addressbook[0]?.phone.length > 0) ? customer.addressbook[0].phone[0].value : '';
    this.billcontact.email = (customer.addressbook[0]?.email.length > 0) ? customer.addressbook[0].email[0].value : '';

    const defaultShippingAddress = customer.addressbook && customer.addressbook.length > 0 ? customer.addressbook.filter(address => address.default === true) : [];

    if (defaultShippingAddress.length > 0) {
      this.shipto.shipname = customer.custname;
      this.shipto.address = defaultShippingAddress[0].address[0]?.value.address || '';
      this.shipto.country = defaultShippingAddress[0].address[0]?.value.country || '';
      this.shipto.city = defaultShippingAddress[0].address[0]?.value.city || '';
      this.shipto.state = defaultShippingAddress[0].address[0]?.value.state || '';
      this.shipto.zip = defaultShippingAddress[0].address[0]?.value.zip || '';
      this.shipto.rdi = defaultShippingAddress[0].address[0]?.value.rdi || '';
      this.shipto.isValid = defaultShippingAddress[0].address[0]?.value.isValid || '';
      this.shipto.notes = defaultShippingAddress[0].address[0]?.value.notes || '';
      this.shipto.phone = defaultShippingAddress[0].phone[0]?.value || '';
      this.shipto.email = defaultShippingAddress[0].email[0]?.value || '';
      this.shipto.fax = '';
    }

    if (customer.addressbook && customer.addressbook.length === 1) {
      this.shipcontact.name = (customer.addressbook[0].firstname.length > 0 || customer.addressbook[0].lastname.length > 0) ?
        customer.addressbook[0].firstname + ' ' + customer.addressbook[0].lastname : '';
      this.shipcontact.phone = (customer.addressbook[0].phone.length > 0) ? customer.addressbook[0].phone[0].value : '';
      this.shipcontact.email = (customer.addressbook[0].email.length > 0) ? customer.addressbook[0].email[0].value : '';
    } else {
      if (defaultShippingAddress.length > 0) {
        this.shipcontact.name = (defaultShippingAddress[0].firstname.length > 0 || defaultShippingAddress[0].lastname.length > 0) ?
          defaultShippingAddress[0].firstname + ' ' + defaultShippingAddress[0].lastname : '';
        this.shipcontact.phone = (defaultShippingAddress[0].phone.length > 0) ? defaultShippingAddress[0].phone[0].value : '';
        this.shipcontact.email = (defaultShippingAddress[0].email.length > 0) ? defaultShippingAddress[0].email[0].value : '';
      } else {
        this.shipcontact.name = '';
        this.shipcontact.phone = '';
        this.shipcontact.email = '';
      }
    }

    // TODO: check if we need to update items with new pricelist and location ('shipfrom')

    this.updateOrderTotals();
  }

  removeCustomer() {
    this.custno = '';
    this.custname = '';
    this.idgrp = '';
    this.shipfrom = '';
    this.pricelist = '';
    this.discper = 0;
    this.terms = '';

    this.shipping.shipvia = '';
    this.shipping.shipviadesc = '';
    this.shipping.shipmethod = '';

    this.salereps.commission = 0;
    this.salereps.reps = [];

    this.billto.address = '';
    this.billto.country = '';
    this.billto.city = '';
    this.billto.state = '';
    this.billto.zip = '';
    this.billto.rdi = '';
    this.billto.notes = '';
    this.billto.isValid = '';
    this.billto.phone = '';
    this.billto.fax = '';
    this.billto.email = '';

    this.billcontact.name = '';
    this.billcontact.phone = '';
    this.billcontact.email = '';

    this.shipto.shipname = '';
    this.shipto.address = '';
    this.shipto.country = '';
    this.shipto.city = '';
    this.shipto.state = '';
    this.shipto.zip = '';
    this.shipto.rdi = '';
    this.shipto.isValid = '';
    this.shipto.notes = '';
    this.shipto.phone = '';
    this.shipto.email = '';
    this.shipto.fax = '';

    this.shipcontact.name = '';
    this.shipcontact.phone = '';
    this.shipcontact.email = '';

    // TODO: check if we need to remove related details from items also

    this.updateOrderTotals();
  }

  addMiscCharge(miscCharge: MiscChargeModel, value?: Partial<OrderMiscModel>) {
    const orderMisc = new OrderMiscModel().hydrate({
      auto: false,
      miscno: miscCharge._id,
      description: value?.description || miscCharge.description,
      chargeonce: miscCharge.chargeonce,
      type: value?.type || miscCharge.type,
      value: +value?.value || miscCharge.value,
      qty: +value?.qty || miscCharge.qty,
    });

    this.addOrderMisc(orderMisc);

    return orderMisc;
  }

  addOrderMisc(misc: OrderMiscModel) {
    this.misc.push(misc);
    this.updateOrderTotals();
  }

  removeOrderMisc(misc: OrderMiscModel) {
    const index = this.misc.findIndex((x) => x.miscno === misc.miscno);
    this.misc.splice(index, 1);
    this.updateOrderTotals();
  }

  cancelOrderMisc(misc: OrderMiscModel) {
    const miscLine = this.misc.find((x) => x.miscno === misc.miscno);

    miscLine.value = miscLine.extprice;
    miscLine.extprice -= miscLine.topay;
    miscLine.topay = 0;
    miscLine.type = 'fixed';
    miscLine.qty = 0;
  }

  setShippingAsBilling() {
    this.shipto.shipname = this.custname;
    this.shipto.address = this.billto.address;
    this.shipto.city = this.billto.city;
    this.shipto.zip = this.billto.zip;
    this.shipto.country = this.billto.country;
    this.shipto.state = this.billto.state.trim();
    this.shipto.phone = this.billto.phone;
    this.shipto.rdi = this.billto.rdi;
    this.shipto.isValid = this.billto.isValid || '';
    this.shipto.notes = this.billto.notes;

    this.shipcontact.name = this.billcontact.name;
    this.shipcontact.phone = this.billcontact.phone;
    this.shipcontact.fax = this.billcontact.fax;
    this.shipcontact.email = this.billcontact.email;
  }

  clearShippingDetails() {
    this.shipto.shipname = '';
    this.shipto.address = '';
    this.shipto.city = '';
    this.shipto.zip = '';
    this.shipto.country = '';
    this.shipto.state = '';
    this.shipto.phone = '';
    this.shipto.notes = '';
    this.shipto.rdi = '';
    this.shipto.isValid = '';

    this.shipcontact.name = '';
    this.shipcontact.phone = '';
    this.shipcontact.fax = '';
    this.shipcontact.email = '';
  }
}
export interface Contact {
  name: string;
  title: string;
  email: string;
  phone: string;
  fax: string;
}
export interface ShipAddress {
  shipname: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
  fax: string;
  email: string;
  rdi: string;
  notes: string;
  isValid: string;
}
export interface Tracking {
  app: string;
  user: string;
  originsource: string;
  originby: string;
  origindetail: string;
}
export interface OrderSaleReps {
  commission: number;
  commtotal: number;
  reps: OrderRep[];
}

export interface OrderRep {
  repcode: string;
  percentage: number;
  subrepcode: string;
  commval: number;
  commplanid: string;
  itmes: OrderRepItem[];
}

export interface OrderRepItem {
  itemno: number;
  lineno: string;
  commclassid: string;
  commval: number;
  commper: number;
}

export interface CCAttached {
  type: string;
  holderName: string;
  number: string;
  expiration: Expiration;
  cardReference: string;
  billingAddress: BillAddress;
  internalref: string;
  cardonfile: string;
}

export interface Expiration {
  month: number;
  year: number;
}

export interface BillAddress {
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface Project {
  projectno: string;
  projectname: string;
}

export interface Shipping {
  shipvia: string;
  shipviadesc: string;
  shipmethod: string;
  options?: string[];
}

export interface Exemption {
  pass: boolean;
  msg: string;
  exemptionid: string;
}

export interface Salestax {
  chargeSalestax: boolean;
}

export interface ShippingStatus {
  date: number;
  document: string;
  shipvia: string;
  status: string;
  statusid: string;
  tracking: string;
  type: string;
}

export interface LabelValue {
  label: string;
  value: any;
}

export interface OrderLock {
  timestamp: {
    $date: {
      $numberLong: string;
    }
  };
  urserId: {
    $oid: string
  };
  userName: string;
}
