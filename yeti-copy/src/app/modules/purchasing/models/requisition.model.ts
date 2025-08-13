import { BaseModel } from '../../../core/models/base.model';


export class RequisitionModel extends BaseModel {
  audttime: number;
  audtuser: string;
  billto: string;
  comments: string;
  description: string;
  discamt: number;
  discper: number;
  items: RequisitionItem[];
  itemtotal: number;
  receiveto: string;
  reqby: string;
  reqfiscper: number;
  reqfiscyr: number;
  reqnet: number;
  reqtime: number;
  statdate: number;
  status: string;
  _id: string;

  hydrate(value: { [key: string]: any }): this {
    super.hydrate(value);

    this.items = this.items.map(item => new RequisitionItem().hydrate(item));
    return this;
  }

  addItem(itemForm: FormGroupTyped<Partial<RequisitionItem>>) {
    const requisitionItem = new RequisitionItem().hydrate(itemForm);
    this.addReqItem(requisitionItem);
    return requisitionItem;
  }

  addReqItem(item: RequisitionItem) {
    this.items.unshift(item);
    this.updateRequisitionTotals();
  }

  removeReqItem(item: RequisitionItem) {
    const index = this.items.findIndex((x) => x.itemno === item.itemno);
    this.items.splice(index, 1);
    this.updateRequisitionTotals();
  }

  updateRequisitionTotals() {
    let itemtotal = 0;

    this.items.forEach(item => {
      itemtotal += (Number(item.qtyorder)  * Number(item.unitcost));
    });

    this.itemtotal = itemtotal;

    if (this.discper > 0) {
      this.discamt = (this.itemtotal * this.discper) / 100;
    }

    this.reqnet = itemtotal - this.discamt;
  }


  checkIfItemExists(item: RequisitionItem) {
    for (const i in this.items) {
      if (item.itemno === this.items[i].itemno) {
        return true;
      }
    }
    return false;
  }
}

export class RequisitionItem extends BaseModel {
  comments: string;
  description: string;
  discamt: number;
  discper: number;
  extprice: number;
  factor: number;
  itemnet: number;
  itemno: string;
  lineno: string;
  location: string;
  priceover: boolean;
  qtyorder: number;
  stockitem: boolean;
  unitcost: number;
  uom: string;
  venditmno: string;
  vendno: string;
  vendor: string;
}
