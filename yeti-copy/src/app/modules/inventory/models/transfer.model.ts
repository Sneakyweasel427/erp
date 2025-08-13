import { BaseModel } from 'src/app/core/models/base.model';

import { ItemModel } from './item.model';

export class TransferModel extends BaseModel {
  _id: string;
  addcost: number;
  audttime: number;
  audtuser: string;
  createdby: string;
  createdon: number;
  description: string;
  exparvdate: number;
  items: TransferItemModel[];
  prorate: string;
  reference: string;
  status: string;
  transdate: number;
  type: string;

  constructor() {
    super();

    this.description = '';
    this.reference = '';
    this.transdate = 0;
    this.items = [];
  }

  hydrate(value: { [key: string]: any }): this {
    super.hydrate(value);

    this.items = this.items.map(item => new TransferItemModel().hydrate(item));
    return this;
  }

  addItem(item: ItemModel, value?: Partial<TransferItemModel>) {
    const lineItem = new TransferItemModel().hydrate({
      itemno: item._id,
      description: value?.description || item.fullname,
      fromloc: value.fromloc,
      toloc: value.toloc,
      qtytransfer: value.qtytransfer,
      qtyreceived: value.qtyreceived,
      qtyoutstanding: value.qtytransfer - value.qtyreceived,
      uom: item.price[0].uom,
      stockitem: true,
      factor: item.price[0].factor,
      extcost: 0,
    });

    this.addLineItem(lineItem);

    return lineItem;
  }

  addLineItem(lineItem: TransferItemModel) {
    if (this.items) {
      this.items.unshift(lineItem);
    } else {
      this.items = [];
      this.items.push(lineItem);
    }
  }

  removeLineItem(itemno: string) {
    const index = this.items.findIndex((x) => x.itemno === itemno);
    this.items.splice(index, 1);
  }
}

export class TransferItemModel extends BaseModel {
  description: string;
  extcost: number;
  factor: number;
  fromloc: string;
  itemno: string;
  lineno: string;
  qtyoutstanding: number;
  qtyreceived: number;
  qtytransfer: number;
  stockitem: boolean;
  toloc: string;
  uom: string;
}


