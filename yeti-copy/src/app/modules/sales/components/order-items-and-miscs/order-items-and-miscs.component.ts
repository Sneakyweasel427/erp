import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { LineItemModel, OrderModel } from '../../models';
import { ItemLocationModel, ItemModel, ItemPriceModel } from '../../../inventory/models';
import { OrderFormsService } from '../../forms/order-forms.service';
import { OrderMiscModel } from '../../models/order/misc.model';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';

@Component({
  selector: 'app-order-items-and-miscs',
  templateUrl: './order-items-and-miscs.component.html'
})
export class OrderItemsAndMiscsComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() order: OrderModel;
  @Input() itemLocations: ItemLocationModel[];
  @Input() priceLists: ItemPriceModel[];

  get itemForms(): AbstractControl[] { return (this.formGroup.get('items') as FormArray).controls; }
  get miscForms(): AbstractControl[] { return (this.formGroup.get('misc') as FormArray).controls; }

  constructor(private orderFormsService: OrderFormsService, private dialog: MatDialog) { }

  ngOnInit(): void {
    if (!this.formGroup) {
      this.formGroup = this.orderFormsService.getItemsAndMiscsForm();
    }

    (this.formGroup.get('items') as FormArrayTyped<LineItemModel>).controls.forEach((form) => form.valueChanges.subscribe(values => {
      const index = (this.formGroup.get('items') as FormArrayTyped<LineItemModel>).controls.findIndex(fe => fe === form);
      this.order.items[index].hydrate(values);
    }));
    (this.formGroup.get('misc') as FormArrayTyped<OrderMiscModel>).controls.forEach((form) => form.valueChanges.subscribe(values => {
      const index = (this.formGroup.get('misc') as FormArrayTyped<OrderMiscModel>).controls.findIndex(fe => fe === form);
      this.order.misc[index].hydrate(values);
    }));

    this.formGroup.valueChanges.subscribe(() => {
      this.order.updateOrderTotals();
    });
  }

  addItemToOrder(event) {
    const lineItem = this.order.addItem(event.selected, event.edits);
    const newItemForm = this.orderFormsService.getLineItemForm() as FormGroupTyped<LineItemModel>;

    newItemForm.patchValue(lineItem);
    newItemForm.valueChanges.subscribe(values => lineItem.hydrate(values));
    (this.formGroup.get('items') as FormArrayTyped<LineItemModel>).insert(0, newItemForm);
  }

  addMiscToOrder(event) {
    const orderMisc = this.order.addMiscCharge(event.selected, event.edits);
    const newMiscForm = this.orderFormsService.getOrderMiscForm() as FormGroupTyped<OrderMiscModel>;

    newMiscForm.patchValue(orderMisc);
    newMiscForm.valueChanges.subscribe(values => orderMisc.hydrate(values));
    (this.formGroup.get('misc') as FormArrayTyped<OrderMiscModel>).push(newMiscForm);
  }

  replaceItemOnOrder(index: number, newItem: ItemModel) {
    let unitprice = newItem.defaultprice;
    const pricelist = this.order.items[index].pricelist;

    if (newItem.price) {
      newItem.price.forEach((productPricing: ItemModel['price'][0]) => {
        if (productPricing.pricelist === pricelist) {
          unitprice = productPricing.price;
        }
      });
    }

    this.itemForms[index].patchValue({
      itemno: newItem._id,
      description: newItem.fullname,
      unitprice
    });
  }

  removeLineItem(index: number) {
    const lineItem = this.order.items[index];
    const formGroup = (this.formGroup.get('items') as FormArray).at(index);

    if (this.order.function === 'PENDING' || !lineItem.lineno) {
      this.order.removeLineItem(lineItem);
      (this.formGroup.get('items') as FormArray).removeAt(index);
    } else {
      formGroup.get('qtybackord').setValue(0);
      if (lineItem.qtyshipped !== 0 && lineItem.qtyorder > lineItem.qtyshipped) {
        formGroup.get('qtyorder').setValue(lineItem.qtyshipped);
      }
    }
  }

  removeMisc(index: number) {
    const miscLine = this.order.misc[index];
    const formGroup = (this.formGroup.get('misc') as FormArray).at(index);

    if (this.order.function === 'PENDING' || !miscLine.lineno) {
      this.order.removeOrderMisc(miscLine);
      (this.formGroup.get('misc') as FormArray).removeAt(index);
    } else {
      formGroup.get('value').setValue(miscLine.extprice);
      formGroup.get('extprice').setValue(miscLine.extprice - miscLine.topay);
      formGroup.get('topay').setValue(0);
      formGroup.get('type').setValue('fixed');
    }
  }

  itemSelected(event){
    if (event) {
      this.formGroup.disable();
    } else {
      this.formGroup.enable();
    }

  }

  itemCheckup(item: ItemModel) {
    return this.checkItemQty(item).then(() => this.checkItemOnOrder(item));
  }

  private checkItemQty(item: ItemModel) {
    // Ignore all items created on the fly using a cookbook or else continue checking
    if (item.cookbookid?.length > 0) {
      return Promise.resolve();
    }
    if (item.qtyavailable <= 0) {
      return new Promise((resolve, reject) => {
        const dialogRef = this.dialog.open(DialogComponent, {
          disableClose: true,
          autoFocus: true,
          data: {
            header: 'Add out of stock item?',
            content: 'This item is currently out of stock. Are you sure you want to add it? Press <b> Yes </b> to add item.',
            buttons: [
              { text: 'No', cssClass: 'bg-primary-100', tabindex: -1, handler: () => { reject(); dialogRef.close(); } },
              { text: 'Yes', color: 'accent', tabindex: 0, handler: () => { resolve(item); dialogRef.close(); } }
            ]
          }
        });
      });
    } else {
      return Promise.resolve();
    }
  }

  private checkItemOnOrder(item: ItemModel) {
    if (this.order.checkIfItemExists(item)) {
      return new Promise((resolve, reject) => {
        const dialogRef = this.dialog.open(DialogComponent, {
          disableClose: true,
          autoFocus: true,
          data: {
            header: 'Warning: item already on the order!',
            content: 'This Item is already on the order. Are you sure you want to add it again ?',
            buttons: [
              { text: 'Cancel', cssClass: 'bg-primary-100',tabindex: -1, handler: () => { reject(); dialogRef.close(); } },
              { text: 'Add', color: 'accent', tabindex: 0, handler: () => { resolve(item); dialogRef.close(); } }
            ]
          }
        });
      });
    } else {
      return Promise.resolve();
    }
  }
}
