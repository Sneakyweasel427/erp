import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Validators } from '@angular/forms';

import { ItemLocationModel, ItemModel, TransferModel } from '../../models';
import { TransferFormsService } from '../transfer-forms.service';
import { TransferItemModel } from '../../models/transfer.model';
import { ItemInventoryModalComponent } from '../../components/item-inventory/item-inventory-modal.component';
import { ItemsService } from '../../services';

@Component({
  selector: 'app-transfer-items-form',
  templateUrl: './transfer-items-form.component.html'
})
export class TransferItemsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<TransferModel>>;
  @Input() transfer: TransferModel;
  @Input() itemLocations: ItemLocationModel[];

  get itemForms(): AbstractControl[] { return (this.formGroup.get('items') as FormArray).controls; }

  itemSpecificLocations: any[] = [];

  constructor(private transferFormsService: TransferFormsService, private dialog: MatDialog, private itemsService: ItemsService) { }

  ngOnInit() {
    if (!this.formGroup) {
      this.formGroup = this.transferFormsService.getItemsForm();
    }

    if (this.transfer) {
      this.itemsService.getCollectionHandler().setFilter(`_id in ${this.transfer.items.map((item) => item.itemno).join(',')}` ).request().then((items: ItemModel[]) => {
        items.forEach((item) => {
          this.filterItemLocations(item);
          this.setQtyTransferMax(this.itemForms.find((form) => form.get('itemno').value === item._id));
        });
      });
    }

    if (!this.transfer) {
      this.transfer = new TransferModel();
    }

    (this.formGroup.get('items') as FormArrayTyped<TransferItemModel>).controls.forEach((form) => form.valueChanges.subscribe(values => {
      const index = (this.formGroup.get('items') as FormArrayTyped<TransferItemModel>).controls.findIndex(fe => fe === form);
      this.transfer.items[index].hydrate(values);
    }));

  }

  itemSelected(event){
    if (event) {
      this.formGroup.disable();
    } else {
      this.formGroup.enable();
    }

  }

  addItemToTransfer(event) {
    const lineItem = this.transfer.addItem(event.selected, event.edits);
    const newItemForm = this.transferFormsService.getLineItemForm() as FormGroupTyped<TransferItemModel>;

    newItemForm.patchValue(lineItem);
    newItemForm.valueChanges.subscribe(values => lineItem.hydrate(values));
    (this.formGroup.get('items') as FormArrayTyped<TransferItemModel>).insert(0, newItemForm);

    this.filterItemLocations(event.selected);
    this.setQtyTransferMax(newItemForm);
  }

  filterItemLocations(item: ItemModel) {
    this.itemSpecificLocations['trans-' + item._id] = item.inventory.filter((a) => (a.qtyoh - a.qtyso - a.qtypk) > 0);
  }

  setQtyTransferMax(itemForm) {
    const selectedLoc = this.itemSpecificLocations['trans-' + itemForm.get('itemno').value].find((loc) => loc.location === itemForm.get('fromloc').value);
    itemForm.get('qtytransfer').setValidators([Validators.required, Validators.min(1), Validators.max(selectedLoc.qtyoh - selectedLoc.qtyso - selectedLoc.qtypk)]);
    itemForm.get('qtytransfer').markAsTouched();
    itemForm.get('qtytransfer').updateValueAndValidity();
  }

  checkFromTo(itemForm) {
    if (itemForm.get('fromloc').value === itemForm.get('toloc').value) {
      return itemForm.get('toloc').setErrors({INVALID_TRANSFER_LOCATION: true});
    } else {
      itemForm.get('toloc').setErrors({INVALID_TRANSFER_LOCATION: false});
      itemForm.get('toloc').updateValueAndValidity();
    }
  }

  openItemInventoryModal(itemId: string): void {
    this.dialog.open(ItemInventoryModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '700px',
      data: itemId
    });
  }

  onRemove(itemForm) {
    const duplicates = this.transfer.items.filter((a) => a.itemno === itemForm.get('itemno').value);
    if (duplicates.length <= 1) {
      delete this.itemSpecificLocations['trans-' + itemForm.get('itemno').value];
    }
    this.transfer.removeLineItem(itemForm.get('itemno').value);
    const formIndex = (this.formGroup.get('items') as FormArray).controls.findIndex((ctrl) => ctrl.get('itemno').value === itemForm.get('itemno').value);
    (this.formGroup.get('items') as FormArray).removeAt(formIndex);
  }
}
