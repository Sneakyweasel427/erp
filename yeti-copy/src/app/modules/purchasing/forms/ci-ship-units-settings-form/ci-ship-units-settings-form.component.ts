import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, UntypedFormArray, UntypedFormGroup, ValidatorFn, Validators } from '@angular/forms';

import { CommercialInvoiceFormsService } from '../commercial-invoice-forms.service';
import { ShipPalletModel, ShipUnitModel } from '../../models/commecrial-invoice/ship-unit.model';
import { SelectionModel } from '@angular/cdk/collections';
import { SharedValidators } from 'src/app/shared/shared.validators';

@Component({
    selector: 'app-ci-ship-units-settings-form',
    templateUrl: './ci-ship-units-settings-form.component.html',
    styleUrls: ['./ci-ship-units-settings-form.component.scss']
})
export class CIShipUnitsSettingsFormComponent implements OnInit {

    @Input() formGroup: UntypedFormGroup;
    @Input() 
    set shipUnits(value: ShipUnitModel[]){

        (this.formGroup.get('shipunits') as UntypedFormArray).clear();
        
        value.forEach((shipUnit)=>{
            const shipUnitForm = this.ciForms.getShipUnitForm();

            shipUnitForm.patchValue(shipUnit);

            shipUnit.items.forEach(item =>{
                const shipUnitItemForm = this.ciForms.getShipUnitItemForm();
                shipUnitItemForm.patchValue(item);
                (shipUnitForm.get('items') as UntypedFormArray).controls.push(shipUnitItemForm);
                (shipUnitForm.get('items') as UntypedFormArray).updateValueAndValidity();
            });
            
            (this.formGroup.get('shipunits') as UntypedFormArray).controls.push(shipUnitForm);
            (this.formGroup.get('shipunits') as UntypedFormArray).updateValueAndValidity();
        });

        if ((this.formGroup.get('pallets') as UntypedFormArray).controls.length > 0) {
            this.hasPallets = true;
            this.openedPallet = 0;
            this.enablePalletsPacking();
        } else {
             this.openedPallet = undefined;
            this.hasPallets = false;
            this.disablePalletsPacking();
        }

        this.formGroup.updateValueAndValidity();
    };

    get shipPalletsForms(): AbstractControl[] { return (this.formGroup.get('pallets') as UntypedFormArray).controls; }
    get shipUnitsForms(): UntypedFormArray { return this.formGroup.get('shipunits') as UntypedFormArray }

    openedPallet: number;
    hasPallets: boolean = false;
    selectedBoxes = new SelectionModel(true, []);

    constructor(private ciForms: CommercialInvoiceFormsService,  private sharedValidators: SharedValidators) { }

    ngOnInit() {
        if (this.formGroup.value.pallets.length > 0) {
            this.hasPallets = true;
            this.openedPallet = 0;
            this.enablePalletsPacking();
        } else {
            this.openedPallet = undefined;
            this.hasPallets = false;
            this.disablePalletsPacking();
        }
    }

    private shipPalletsValidator(): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
            const invalid = this.countUnpackedBoxes() > 0 || this.countEmptyPallets() > 0;
            return invalid ? this.countUnpackedBoxes() > 0 ? { invalidPacking: `Invalid packing. Some boxes are not added to pallets.` } : { invalidPacking: `Invalid packing. Some pallets are empty.` } : null;
        };
    }

    private disablePalletsPacking(){
        (this.formGroup.get('shipunits') as UntypedFormArray).controls.forEach((boxForm)=>{
            boxForm.get('width').setValidators([Validators.required]);
            boxForm.get('height').setValidators([Validators.required,Validators.min(0.01)]);
            boxForm.get('length').setValidators([Validators.required,Validators.min(0.01)]);
            boxForm.get('weight').setValidators([Validators.required,Validators.min(0.01)]);

            boxForm.get('width').updateValueAndValidity();
            boxForm.get('height').updateValueAndValidity();
            boxForm.get('length').updateValueAndValidity();
            boxForm.get('weight').updateValueAndValidity();

            boxForm.updateValueAndValidity();
        });

        (this.formGroup.get('pallets') as UntypedFormArray).controls.forEach((palletForm)=>{
            palletForm.get('weight').setValidators([]);
            palletForm.get('weight').updateValueAndValidity();

            palletForm.get('boxes').setValidators([]);
            palletForm.get('boxes').updateValueAndValidity();
            palletForm.updateValueAndValidity();
        });

        (this.formGroup.get('shipunits') as UntypedFormArray).updateValueAndValidity();
        (this.formGroup.get('pallets') as UntypedFormArray).updateValueAndValidity();

        this.formGroup.clearValidators();
        this.formGroup.updateValueAndValidity();
    }

    private enablePalletsPacking() {
        (this.formGroup.get('pallets') as UntypedFormArray).controls.forEach((palletForm)=>{
            palletForm.get('weight').setValidators([Validators.required]);
            palletForm.get('weight').updateValueAndValidity();
            palletForm.get('boxes').setValidators([this.sharedValidators.minLengthArray(1)]);
            palletForm.get('boxes').updateValueAndValidity();
            palletForm.updateValueAndValidity();
        });
        (this.formGroup.get('shipunits') as UntypedFormArray).controls.forEach((boxForm)=>{
            boxForm.get('width').setValidators([]);
            boxForm.get('height').setValidators([]);
            boxForm.get('length').setValidators([]);
            boxForm.get('weight').setValidators([]);

            boxForm.get('width').updateValueAndValidity();
            boxForm.get('height').updateValueAndValidity();
            boxForm.get('length').updateValueAndValidity();
            boxForm.get('weight').updateValueAndValidity();
            boxForm.updateValueAndValidity();
        });
        (this.formGroup.get('shipunits') as UntypedFormArray).updateValueAndValidity();
        (this.formGroup.get('pallets') as UntypedFormArray).updateValueAndValidity();

        this.formGroup.setValidators([this.shipPalletsValidator()]);
        this.formGroup.updateValueAndValidity();
    }

    updateGroupForm(){
        (this.formGroup.get('shipunits') as UntypedFormArray).updateValueAndValidity();
        (this.formGroup.get('pallets') as UntypedFormArray).updateValueAndValidity();
        this.formGroup.updateValueAndValidity();
    }

    onHasPalletsChange(value){
      this.hasPallets = value;
      if (value) {
        this.addNewPallet();
        this.enablePalletsPacking();
      } else {
        (this.formGroup.get('pallets') as UntypedFormArray).clear();
        (this.formGroup.get('pallets') as UntypedFormArray).updateValueAndValidity();

        this.formGroup.updateValueAndValidity();
        this.disablePalletsPacking();
      }
    }

    moveBoxToPallet(boxId, palletIndex) {
        const shipPalletForm = ((this.formGroup.get('pallets') as UntypedFormArray).at(palletIndex) as FormGroupTyped<ShipPalletModel>);
        shipPalletForm.get('boxes').value.push(boxId);

        shipPalletForm.get('boxes').updateValueAndValidity();

        (this.formGroup.get('shipunits') as UntypedFormArray).updateValueAndValidity();
        (this.formGroup.get('pallets') as UntypedFormArray).updateValueAndValidity();

        this.formGroup.updateValueAndValidity();
    }

    removeBoxFromPallet(boxIndex, palletIndex) {
        const shipPalletForm = ((this.formGroup.get('pallets') as UntypedFormArray).at(palletIndex) as FormGroupTyped<ShipPalletModel>);
        shipPalletForm.get('boxes').value.splice(boxIndex, 1);

        shipPalletForm.get('boxes').updateValueAndValidity();

        (this.formGroup.get('shipunits') as UntypedFormArray).updateValueAndValidity();
        (this.formGroup.get('pallets') as UntypedFormArray).updateValueAndValidity();

        this.formGroup.updateValueAndValidity();
    }

    addNewPallet() {
        const shipPalletForm = this.ciForms.getShipPalletForm() as FormGroupTyped<ShipPalletModel>;
        shipPalletForm.patchValue({
            unit: ((this.formGroup.get('pallets') as UntypedFormArray).length + 1).toString()
        });
        
        shipPalletForm.get('weight').setValidators([Validators.required]);
        shipPalletForm.get('weight').updateValueAndValidity();
        shipPalletForm.get('boxes').setValidators([this.sharedValidators.minLengthArray(1)]);
        shipPalletForm.get('boxes').updateValueAndValidity();
        shipPalletForm.updateValueAndValidity();

        (this.formGroup.get('pallets') as UntypedFormArray).push(shipPalletForm);
        (this.formGroup.get('pallets') as UntypedFormArray).updateValueAndValidity();
         
        this.formGroup.updateValueAndValidity();
        
        this.openedPallet = (this.formGroup.get('pallets') as UntypedFormArray).length - 1;
    }

    removePallet(index) {
        (this.formGroup.get('pallets') as UntypedFormArray).removeAt(index);

        if ((this.formGroup.get('pallets') as UntypedFormArray).length === 0) {
            this.openedPallet = undefined;
            this.hasPallets = false;
            this.disablePalletsPacking();

        } else {
            this.openedPallet = index > 0 ? index - 1 : index;
        }

        (this.formGroup.get('pallets') as UntypedFormArray).updateValueAndValidity();
        this.formGroup.updateValueAndValidity();
    }

    boxIsOnPallet(boxId){
        return this.formGroup.value.pallets.filter(pallet => pallet.boxes.includes(boxId)).length > 0
    }

    countEmptyPallets(){
        return this.formGroup.value.pallets.filter(pallet => pallet.boxes?.length === 0).length;
    }

    countUnpackedBoxes(){
        return this.shipUnitsForms.controls.filter(item => !this.boxIsOnPallet(item.get('unit').value)).length;
    }

    onAddAllBoxesToOnePallet(checked: boolean) {
      if (checked) {
        (this.formGroup.get('shipunits') as UntypedFormArray).controls.forEach((control: AbstractControl) => {
          if (!this.boxIsOnPallet(control.get('unit').value)) {
            this.selectedBoxes.select(control);
          }
        });
      } else {
        this.selectedBoxes.clear();
      }
    }

    onBoxChecked(item, checked: boolean) {
      checked ? this.selectedBoxes.select(item) : this.selectedBoxes.deselect(item);
    }

    moveSelectedBoxesToPallet() {
      (this.formGroup.get('shipunits') as UntypedFormArray).controls.forEach((control: AbstractControl) => {
        if (this.selectedBoxes.isSelected(control)) {
          this.selectedBoxes.deselect(control);
          this.moveBoxToPallet(control.get('unit').value, this.openedPallet);
        }
      });
    }

    countBoxItems(box){
        return  box.value.items.map(item => item.qty).reduce((totalQty, qty) => totalQty + qty, 0);
    }
}
