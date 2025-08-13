import { BaseModel } from 'src/app/core/models/base.model';
import { ItemModel } from './item.model';

export class AdjustmentModel extends BaseModel {
  _id: string;
  addcost: number;
  adjustdate: number;
  audttime: number;
  audtuser: string;
  createdby: string;
  createdon: number;
  description: string;
  items: AdjustmentItemModel[];
  reference: string;
  status: string;

  constructor() {
    super();

    this.description = '';
    this.reference = '';
    this.items = [];
  }

  hydrate(value: { [key: string]: any }): this {
    super.hydrate(value);

    this.items = this.items.map(item => new AdjustmentItemModel().hydrate(item));
    return this;
  }

  addItem(item: ItemModel, value?: Partial<AdjustmentItemModel>) {
    const lineItem = new AdjustmentItemModel().hydrate({
      itemno: item._id,
      description: value?.description || item.fullname,
      qtyadjusted: value.qtyadjusted,
      adjtype: value.adjtype,
      location: value.location,
      uom: item.price[0].uom,
      stockitem: true,
      factor: item.price[0].factor,
      unitcost: item.price[0].price,
    });

    this.addLineItem(lineItem);

    return lineItem;
  }

  addLineItem(lineItem: AdjustmentItemModel) {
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

export class AdjustmentItemModel extends BaseModel {
  adjtype: string;
  description: string;
  factor: number;
  itemno: string;
  lineno: string;
  location: string;
  qtyadjusted: number;
  stockitem: boolean;
  unitcost: number;
  uom: string;
}
