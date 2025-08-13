import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, UntypedFormArray, UntypedFormGroup, ValidatorFn } from '@angular/forms';
import { SelectionModel } from '@angular/cdk/collections';

import { WarehouseFormsService } from '../warehouse-forms.service';
import { ShipPalletModel } from '../../models/shipment.model';

@Component({
  selector: 'app-shipment-ship-pallets-form',
  templateUrl: './shipment-ship-pallets-form.component.html',
  styleUrls: ['./shipment-ship-pallets-form.component.scss']
})
export class ShipmentShipPalletsFormComponent implements OnInit {

  @Input() formGroup: UntypedFormGroup;

  get shipUnitsForms(): UntypedFormArray { return this.formGroup.get('shipunits') as UntypedFormArray; }
  get palletsForms(): UntypedFormArray { return this.formGroup.get('pallets') as UntypedFormArray; }

  openedPallet: number;
  selectedBoxes = new SelectionModel(true, []);

  constructor(private warehouseFormsService: WarehouseFormsService) { }

  ngOnInit() {
    this.formGroup.get('pallets').addValidators([this.shipPalletsValidator()]);

    if (this.palletsForms.length > 0) {
      (this.formGroup.get('shipunits') as UntypedFormArray).disable();
      this.openedPallet = 0;
    } else {
      (this.formGroup.get('pallets') as UntypedFormArray).disable();
    }
  }

  private shipPalletsValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const unpackedBoxes = this.formGroup.getRawValue().shipunits.filter(shipunit => !this.boxIsOnPallet(shipunit.unit)).length;
      const emptyPallets =  this.formGroup.getRawValue().pallets.filter(pallet => pallet.boxes?.length === 0).length;

      if (unpackedBoxes > 0) { return { invalidPacking: `Invalid packing. Some boxes are not added to pallets.` }; }
      if (emptyPallets > 0) { return { invalidPacking: `Invalid packing. Some pallets are empty.` }; }

      return null;
    };
  }

  onPalletsChange(value) {
    if (value) {
      (this.formGroup.get('shipunits') as UntypedFormArray).disable();
      (this.formGroup.get('pallets') as UntypedFormArray).enable();

      if (this.palletsForms.length  === 0) {
        this.addNewPallet();
      }
    } else {
      (this.formGroup.get('pallets') as UntypedFormArray).disable();
      (this.formGroup.get('shipunits') as UntypedFormArray).enable();
    }
  }

  moveShipUnitToPallet(shipunitNo, palletIndex) {
    const shipPalletForm = ((this.formGroup.get('pallets') as UntypedFormArray).at(palletIndex) as FormGroupTyped<ShipPalletModel>);
    const boxes = (shipPalletForm.get('boxes').value as Array<string>).concat([shipunitNo]);
    shipPalletForm.get('boxes').setValue(boxes);
    // unselect shipunit
    this.selectedBoxes.deselect(shipunitNo);
  }

  removeShipUnitFromPallet(shipunitNo, palletIndex) {
    const shipPalletForm = ((this.formGroup.get('pallets') as UntypedFormArray).at(palletIndex) as FormGroupTyped<ShipPalletModel>);
    const boxes = shipPalletForm.get('boxes').value as Array<string>;
    boxes.splice(shipunitNo, 1);
    shipPalletForm.get('boxes').setValue(boxes);
  }

  addNewPallet() {
    const shipPalletForm = this.warehouseFormsService.getShipPalletForm() as FormGroupTyped<ShipPalletModel>;
    shipPalletForm.patchValue({
      unit: ((this.formGroup.get('pallets') as UntypedFormArray).length + 1).toString()
    });
    (this.formGroup.get('pallets') as UntypedFormArray).push(shipPalletForm);
    this.openedPallet = (this.formGroup.get('pallets') as UntypedFormArray).length - 1;
  }

  removePallet(index) {
    (this.formGroup.get('pallets') as UntypedFormArray).removeAt(index);

    if ((this.formGroup.get('pallets') as UntypedFormArray).length === 0) {
      this.openedPallet = undefined;
    } else {
      this.openedPallet = index > 0 ? index - 1 : index;
    }
  }

  boxIsOnPallet(boxId) {
    return this.formGroup.getRawValue().pallets.filter(pallet => pallet.boxes.includes(boxId)).length > 0;
  }

  countEmptyPallets() {
    return this.formGroup.getRawValue().pallets.filter(pallet => pallet.boxes?.length === 0).length;
  }

  countUnpackedBoxes() {
    return this.formGroup.getRawValue().shipunits.filter(shipunit => !this.boxIsOnPallet(shipunit.unit)).length;
  }

  selectAllBoxes(value: boolean) {
    if (value) {
      this.shipUnitsForms.controls.forEach((control: AbstractControl) => {
        if (!this.boxIsOnPallet(control.get('unit').value)) { this.selectedBoxes.select(control.get('unit').value); }
      });
    } else {
      this.selectedBoxes.clear();
    }
  }

  selectBox(shipunitNo, value: boolean) {
    value ? this.selectedBoxes.select(shipunitNo) : this.selectedBoxes.deselect(shipunitNo);
  }

  moveSelectedBoxesToPallet() {
    (this.formGroup.get('shipunits') as UntypedFormArray).controls.forEach((control: AbstractControl) => {
      if (this.selectedBoxes.isSelected(control.get('unit').value)) {
        this.moveShipUnitToPallet(control.get('unit').value, this.openedPallet);
      }
    });
  }

  countBoxItems(box){
    return  box.value.items.map(item => item.qty).reduce((totalQty, qty) => totalQty + qty, 0);
}

}
