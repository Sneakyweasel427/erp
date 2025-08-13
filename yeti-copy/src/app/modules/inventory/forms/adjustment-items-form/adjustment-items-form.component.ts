import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Validators } from '@angular/forms';

import { AdjustmentModel, ItemLocationModel, ItemModel } from '../../models';
import { AdjustmentFormsService } from '../adjustment-forms.service';
import { ItemsService } from '../../services';
import { AdjustmentItemModel } from '../../models/adjustment.model';
import { ItemInventoryModalComponent } from '../../components/item-inventory/item-inventory-modal.component';

@Component({
  selector: 'app-adjustment-items-form',
  templateUrl: './adjustment-items-form.component.html'
})
export class AdjustmentItemsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<AdjustmentModel>>;
  @Input() adjustment: AdjustmentModel;
  @Input() itemLocations: ItemLocationModel[];

  get itemForms(): AbstractControl[] { return (this.formGroup.get('items') as FormArray).controls; }

  itemSpecificLocations: any[] = [];

  constructor(private adjustmentFormsService: AdjustmentFormsService, private dialog: MatDialog, private itemsService: ItemsService) { }

  ngOnInit() {
    if (!this.formGroup) {
      this.formGroup = this.adjustmentFormsService.getItemsForm();
    }

    if (this.adjustment) {
      this.itemsService.getCollectionHandler().setFilter(`_id in ${this.adjustment.items.map((item) => item.itemno).join(',')}` ).request().then((items: ItemModel[]) => {
        items.forEach((item) => {
          this.filterItemLocations(item);
          this.setQtyAdjMax(this.itemForms.find((form) => form.get('itemno').value === item._id));
        });
      });
    }

    if (!this.adjustment) {
      this.adjustment = new AdjustmentModel();
    }

    (this.formGroup.get('items') as FormArrayTyped<AdjustmentItemModel>).controls.forEach((form) => form.valueChanges.subscribe(values => {
      const index = (this.formGroup.get('items') as FormArrayTyped<AdjustmentItemModel>).controls.findIndex(fe => fe === form);
      this.adjustment.items[index].hydrate(values);
    }));
  }

  itemSelected(event){
    if (event) {
      this.formGroup.disable();
    } else {
      this.formGroup.enable();
    }

  }

  addItemToAdjustment(event) {
    const lineItem = this.adjustment.addItem(event.selected, event.edits);
    const newItemForm = this.adjustmentFormsService.getLineItemForm() as FormGroupTyped<AdjustmentItemModel>;

    newItemForm.patchValue(lineItem);
    newItemForm.valueChanges.subscribe(values => lineItem.hydrate(values));
    (this.formGroup.get('items') as FormArrayTyped<AdjustmentItemModel>).insert(0, newItemForm);

    this.filterItemLocations(event.selected);
    this.setQtyAdjMax(newItemForm);
  }

  filterItemLocations(item: ItemModel) {
    this.itemSpecificLocations['adj-' + item._id] = item.inventory.filter((a) => a.qtyoh - a.qtyso - a.qtypk > 0);
  }

  setQtyAdjMax(itemForm) {
    if (itemForm.get('adjtype').value === 'decrease') {
      let selectedLoc = this.itemSpecificLocations['adj-' + itemForm.get('itemno').value].find((loc) => loc.location === itemForm.get('location').value);

      if (!selectedLoc) {
        itemForm.get('location').setValue(this.itemSpecificLocations['adj-' + itemForm.get('itemno').value][0].location);
        selectedLoc = this.itemSpecificLocations['adj-' + itemForm.get('itemno').value][0];
      }

      itemForm.get('qtyadjusted').setValidators([Validators.required, Validators.min(1), Validators.max(selectedLoc.qtyoh - selectedLoc.qtyso - selectedLoc.qtypk)]);
      itemForm.get('qtyadjusted').markAsTouched();
      itemForm.get('qtyadjusted').updateValueAndValidity();
    } else {
      itemForm.get('qtyadjusted').setValidators([Validators.required, Validators.min(1)]);
      itemForm.get('qtyadjusted').markAsTouched();
      itemForm.get('qtyadjusted').updateValueAndValidity();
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
    const duplicates = this.adjustment.items.filter((a) => a.itemno === itemForm.get('itemno').value);
    if (duplicates.length <= 1) {
      delete this.itemSpecificLocations['adj-' + itemForm.get('itemno').value];
    }
    this.adjustment.removeLineItem(itemForm.get('itemno').value);
    const formIndex = (this.formGroup.get('items') as FormArray).controls.findIndex((ctrl) => ctrl.get('itemno').value === itemForm.get('itemno').value);
    (this.formGroup.get('items') as FormArray).removeAt(formIndex);
  }

}
