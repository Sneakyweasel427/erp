import { BaseModel } from '../../../core/models/base.model';
import { LineItemModel } from './commecrial-invoice/line-item.model';
import { ShipPalletModel, ShipUnitModel } from './commecrial-invoice/ship-unit.model';

export class CommercialInvoiceModel extends BaseModel {

  _id: string;
  status: string;
  invoiceno: string;
  invdate: number;
  container: string;
  exparvdate: number;
  description: string;
  comments: string;
  reference: string;
  fob: string;
  items: LineItemModel[];
  shipunits: ShipUnitModel[];
  pallets: ShipPalletModel[];
  countryoforigin: string;
  audttime: number;
  audtuser: string;
  statdate: number;
  invfiscyr: number;
  invfiscper: number;
  createdby: string;
  createdon: number;
  itemtotal: number;

  constructor() {
    super();

    this.items = [];
    this.shipunits = [];
    this.pallets = [];
    this.reference = '';
  }

  hydrate(value: { [key: string]: any }): this {
    super.hydrate(value);

    this.items = this.items.map(item => new LineItemModel().hydrate(item));
    this.shipunits = this.shipunits.map(unit => new ShipUnitModel().hydrate(unit));
    this.pallets = this.pallets.map(unit => new ShipPalletModel().hydrate(unit));

    return this;
  }

  addItem(itemForm: FormGroupTyped<Partial<LineItemModel>>) {
    const poShipmentItem = new LineItemModel().hydrate(itemForm);
    this.addPoShipmentItem(poShipmentItem);
    return poShipmentItem;
  }

  addPoShipmentItem(item: LineItemModel) {
    this.items.unshift(item);
  }

  removePoShipmentItem(item: LineItemModel) {
    const index = this.items.findIndex((x) => x.itemno === item.itemno);
    this.items.splice(index, 1);
  }
}
