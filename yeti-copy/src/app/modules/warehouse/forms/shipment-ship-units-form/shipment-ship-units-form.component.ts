import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormArray, UntypedFormGroup, ValidatorFn } from '@angular/forms';

import { ShipmentItemModel, ShipUnitItemModel, ShipUnitModel } from '../../models/shipment.model';
import { WarehouseFormsService } from '../warehouse-forms.service';

@Component({
  selector: 'app-shipment-ship-units-form',
  templateUrl: './shipment-ship-units-form.component.html',
  styleUrls: ['./shipment-ship-units-form.component.scss']
})
export class ShipmentShipUnitsFormComponent implements OnInit {

  @Input() formGroup: UntypedFormGroup;

  @Input()
  set shipmentItems(value: Partial<ShipmentItemModel>[]) {

    this._shipmentItems.forEach(oldLineItem => {
      const newLineItem = value.find(nl => nl.itemno === oldLineItem.itemno);

      if (!newLineItem || newLineItem.qtytoship !== oldLineItem.qtytoship || newLineItem.description !== oldLineItem.description || newLineItem.location !== oldLineItem.location) {
        (this.formGroup.get('shipunits') as UntypedFormArray).controls.forEach((shipUnitForm: FormGroupTyped<ShipUnitModel>) => {
          const boxedItemIndex = (shipUnitForm.get('items') as UntypedFormArray).controls.findIndex(itemForm => {
            return itemForm.get('itemno').value === oldLineItem.itemno;
          });
          if (boxedItemIndex >= 0) {
            (shipUnitForm.get('items') as UntypedFormArray).removeAt(boxedItemIndex);
          }
        });
      }
    });
    this._shipmentItems = value;
  }

  get shipmentItems(): Partial<ShipmentItemModel>[] {
    return this._shipmentItems;
  }

  private _shipmentItems: Partial<ShipmentItemModel>[] = [];

  get shipUnitsForms(): AbstractControl[] {
    return (this.formGroup.get('shipunits') as UntypedFormArray).controls;
  }

  openedBox: number;
  validQty: boolean;

  constructor(private warehouseFormsService: WarehouseFormsService) { }

  ngOnInit() {
    this.formGroup.setValidators([this.shipUnitsValidator()]);
    if (this.formGroup.value.items?.length > 0) {
      this.openedBox = 0;
      this.enablePacking();
    }
  }

  private shipUnitsValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const invalidControls = [];
      this.formGroup.value.shipunits.forEach((shipUnit) => {
        if (!shipUnit.items.length) {
          invalidControls.push(shipUnit);
        }
      });
      return (invalidControls.length || this.shipUnitsForms.length === 0) ? { invalidPacking: `You must pack at least one item for shipment.` } : null;
    };
   
  }

  private enablePacking() {
    this.formGroup.updateValueAndValidity();
  }

  private disablePacking() {
    this.formGroup.updateValueAndValidity();
  }

  validateQtyInput(input: HTMLInputElement) {
    return Number(input.value) <= Number(input.max) && Number(input.value) >= Number(input.min);
  }

  getQtyInBoxes(lineItem: Partial<ShipmentItemModel>) {
    let sum = 0;
    this.formGroup.value.shipunits.forEach(shipUnit => {
      shipUnit.items?.forEach(itemInBox => {
        if (lineItem.itemno === itemInBox.itemno) {
          sum += Number(itemInBox.qty);
        }
      });
    });
    return sum;
  }

  moveItemInBox(shipmentItem: ShipmentItemModel, boxIndex, qty) {
    const shipUnitForm = ((this.formGroup.get('shipunits') as UntypedFormArray).at(boxIndex) as FormGroupTyped<ShipUnitModel>);
    const boxedItemForm = (shipUnitForm.get('items') as UntypedFormArray).controls.find(itemForm => {
      return itemForm.get('itemno').value === shipmentItem.itemno;
    });
    if (boxedItemForm) {
      boxedItemForm.get('qty').setValue(Number(boxedItemForm.get('qty').value) + Number(qty));
    } else {
      const newItemForm = this.warehouseFormsService.getShipUnitItemForm();
      newItemForm.patchValue({
        description: shipmentItem.description,
        itemno: shipmentItem.itemno,
        lineno: shipmentItem.lineno,
        location: shipmentItem.location,
        qty: Number(qty)
      });
      (shipUnitForm.get('items') as UntypedFormArray).push(newItemForm);
    }
  }

  removeItemFromBox(boxedItem: ShipUnitItemModel, boxIndex, qty) {
    const shipUnitForm = ((this.formGroup.get('shipunits') as UntypedFormArray).at(boxIndex) as FormGroupTyped<ShipUnitModel>);
    const boxedItemIndex = (shipUnitForm.get('items') as UntypedFormArray).controls.findIndex(itemForm => {
      return itemForm.get('itemno').value === boxedItem.itemno;
    });

    if (Number(boxedItem.qty) - Number(qty) <= 0) {
      (shipUnitForm.get('items') as UntypedFormArray).removeAt(boxedItemIndex);
    } else {
      const boxedItemForm = (shipUnitForm.get('items') as UntypedFormArray).at(boxedItemIndex);
      boxedItemForm.get('qty').setValue(Number(boxedItem.qty) - Number(qty));
    }
  }

  addNewBox() {
    if ((this.formGroup.get('shipunits') as UntypedFormArray).length === 0) {
      this.enablePacking();
    }

    const shipUnitForm = this.warehouseFormsService.getShipUnitForm(false) as FormGroupTyped<ShipUnitModel>;
    shipUnitForm.patchValue({
      unit: ((this.formGroup.get('shipunits') as UntypedFormArray).length + 1).toString()
    });
    (this.formGroup.get('shipunits') as UntypedFormArray).push(shipUnitForm);
    this.openedBox = (this.formGroup.get('shipunits') as UntypedFormArray).length - 1;
  }

  removeBox(index) {
    (this.formGroup.get('shipunits') as UntypedFormArray).removeAt(index);

    if ((this.formGroup.get('shipunits') as UntypedFormArray).length === 0) {
      this.openedBox = undefined;
      this.disablePacking();
    } else {
      this.openedBox = index > 0 ? index - 1 : index;
    }
  }

  countEmptyBoxes(){
    return this.formGroup.value.shipunits.filter(unit => unit.items?.length === 0).length;
  }

  countUnpackedItems(){
    return this.shipmentItems.filter(item => this.getQtyInBoxes(item) < item.qtybackord).length;
  }

  boxItemsIndividually() {
    this.shipmentItems.forEach((shipmentItem: ShipmentItemModel, itemIndex: number) =>  {
      const totalQty = shipmentItem.qtybackord;
      const qtyAlreadyBoxed = this.getQtyInBoxes(shipmentItem);
      if (totalQty !== qtyAlreadyBoxed) {
        const qtyUnboxed = totalQty - qtyAlreadyBoxed;
        for (let i = 0; i < qtyUnboxed; i++) {
          this.openedBox = ((this.formGroup.get('shipunits') as UntypedFormArray).controls.findIndex((ctrl) => (ctrl.get('items') as UntypedFormArray).controls.length === 0));
          if (this.openedBox === -1) {
            this.addNewBox();
          }
          if (((this.formGroup.get('shipunits') as UntypedFormArray).at(this.openedBox).get('items') as UntypedFormArray).controls.length !== 0) {
            this.addNewBox();
          }
          this.moveItemInBox(shipmentItem, this.openedBox, 1);
        }
      }
    });
  }

  boxAllInSameBox(){
    this.openedBox = ((this.formGroup.get('shipunits') as UntypedFormArray).controls.findIndex((ctrl) => (ctrl.get('items') as UntypedFormArray).controls.length === 0));
    if (this.openedBox === -1) {
      this.addNewBox();
    }

    this.shipmentItems.forEach((shipmentItem: ShipmentItemModel, itemIndex: number) =>  {
      const totalQty = shipmentItem.qtybackord;
      const qtyAlreadyBoxed = this.getQtyInBoxes(shipmentItem);
      if (totalQty !== qtyAlreadyBoxed) {
        const qtyUnboxed = totalQty - qtyAlreadyBoxed;
          this.moveItemInBox(shipmentItem, this.openedBox, qtyUnboxed);
      }
    });
}

}
