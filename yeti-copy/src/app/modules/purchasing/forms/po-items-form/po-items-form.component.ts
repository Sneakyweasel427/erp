import { Component, Input, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { lastValueFrom } from 'rxjs';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ItemLocationModel, ItemModel } from 'src/app/modules/inventory/models';
import { ItemsService } from 'src/app/modules/inventory/services';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { PurchaseOrderModel } from '../../models/purchase-order.model';
import { LineItemModel } from '../../models/purchase-order/line-item.model';
import { PurchaseOrderFormsService } from '../purchase-order-forms.service';

@Component({
  selector: 'app-po-items-form',
  templateUrl: './po-items-form.component.html',
  styleUrls: ['./po-items-form.component.scss']
})
export class POItemsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<PurchaseOrderModel>>;
  @Input() locations: ItemLocationModel[];
  @Input() purchaseOrder: PurchaseOrderModel;

  searching: boolean;
  searchResults: ItemModel[];
  itemsCollection: CollectionHandler<ItemModel>;
  itemsSearchDialog: MatDialogRef<DialogComponent>;

  selectedItem: ItemModel;
  itemPrepareForm: FormGroupTyped<Partial<LineItemModel>>;

  get itemForms(): AbstractControl[] { return (this.formGroup.get('items') as FormArray).controls; }

  constructor(private itemsService: ItemsService, private snackBar: MatSnackBar, private dialog: MatDialog, private poForms: PurchaseOrderFormsService) { }

  ngOnInit(): void {
    this.itemsCollection = this.itemsService.getCollectionHandler();
    if (!this.formGroup) {
      this.formGroup = this.poForms.getItemsForm();
    }

    (this.formGroup.get('items') as FormArrayTyped<LineItemModel>).controls.forEach((form) => form.valueChanges.subscribe(values => {
      const index = (this.formGroup.get('items') as FormArrayTyped<LineItemModel>).controls.findIndex(fe => fe === form);
      this.purchaseOrder.items[index].hydrate(values);
    }));

    this.formGroup.valueChanges.subscribe(() => {
      this.purchaseOrder.updateTotals();
    });
  }

  addSelectedItem() {
    const lineItem = this.purchaseOrder.addItem(this.selectedItem, this.itemPrepareForm.value);
    const lineItemForm = this.poForms.getLineItemForm() as FormGroupTyped<LineItemModel>;

    lineItemForm.patchValue(lineItem);
    lineItemForm.valueChanges.subscribe(values => lineItem.hydrate(values));
    (this.formGroup.get('items') as FormArrayTyped<LineItemModel>).insert(0, lineItemForm);

    this.clearSelectedItem();
  }

  removeLineItem(index: number) {
    const lineItem = this.purchaseOrder.items[index];
    const formGroup = (this.formGroup.get('items') as FormArray).at(index);

    if (lineItem.lineno) {
      this.purchaseOrder.cancelLineItem(lineItem);
      formGroup.patchValue(this.purchaseOrder.items[index], { emitEvent: false });
    } else {
      this.purchaseOrder.removeLineItem(lineItem);
      (this.formGroup.get('items') as FormArray).removeAt(index);
    }
  }

  searchForItems(templateRef, searchValue) {
    this.searching = true;
    this.itemsCollection.setLimit(999).setSearch(searchValue).filter(`vendors.vendorid eq ${this.purchaseOrder.vendno} and type eq GENERIC and settings.complete ne false`).then(items => {
      if (items.length === 1) {
        this.onSearchResultSelect(items[0]);
      } else {
        this.itemsSearchDialog = this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Select Item',
            content: templateRef
          }
        });
        this.searchResults = items;
        lastValueFrom(this.itemsSearchDialog.afterClosed()).then(() => this.searchResults = null);
      }
    }).catch(e => {
      const message = e.error?.message ? e.error.message : 'There was an error. Please try again';
      this.snackBar.open(message, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => {
      this.searching = false;
    });
  }

  onSearchResultSelect(item: ItemModel) {
    this.itemPrepareForm = this.poForms.getLineItemForm();
    this.itemPrepareForm.patchValue({
      itemno: item._id,
      description: item.fullname,
      qtyorder: 1,
      unitprice: this.getItemPriceByVendor(item, this.purchaseOrder.vendno),
      location: this.purchaseOrder.shiploc
    });

    this.selectedItem = item;
    if (this.itemsSearchDialog) {
      this.itemsSearchDialog.close();
    }
  }

  clearSelectedItem() {
    this.selectedItem = null;
  }

  getItemPriceByVendor(item: ItemModel, vendno: string) {
    return item.vendors.find(vend => vend.vendorid === vendno).cost;
  }
  splitLine(index, form) {
    const parrentItem = this.purchaseOrder.items[index];

    form.forEach((item, itemIndex) => {
      const lineItemForm = this.poForms.getLineItemForm() as FormGroupTyped<LineItemModel>;

      lineItemForm.patchValue(item);
      (this.formGroup.get('items') as FormArray).insert(index + itemIndex + 1, lineItemForm);
      this.formGroup.updateValueAndValidity();

      const lineItem = new LineItemModel().hydrate({
        itemno: item.itemno,
        cookbookid: parrentItem.cookbookid || '',
        description: item?.description,
        location: item?.location,
        stockitem: parrentItem.stockitem,
        qtyorder: item?.qtyorder,
        qtytransit: 0,
        qtyreceived: 0,
        qtybackord: item?.qtybackord,
        uom: 'each',
        factor: 1,
        unitprice: item?.unitprice,
        priceover: parrentItem.priceover,
        discper: 0,
        comments: item.comments || '',
        instructions: item.instructions || '',
        venditmno: parrentItem.venditmno,
        exparvdate: item.exparvdate || 0
      });

      this.purchaseOrder.insertLineItem(index + itemIndex + 1, lineItem);
    })

    this.purchaseOrder.items.splice(index, 1);
    (this.formGroup.get('items') as FormArray).removeAt(index);

  }
}
