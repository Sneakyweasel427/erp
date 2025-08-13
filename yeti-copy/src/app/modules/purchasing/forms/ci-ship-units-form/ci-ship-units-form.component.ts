import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormArray, UntypedFormGroup, ValidatorFn } from '@angular/forms';

import { CommercialInvoiceFormsService } from '../../forms/commercial-invoice-forms.service';
import { LineItemModel } from '../../models/commecrial-invoice/line-item.model';
import { ShipUnitItemModel, ShipUnitModel } from '../../models/commecrial-invoice/ship-unit.model';

@Component({
    selector: 'app-ci-ship-units-form',
    templateUrl: './ci-ship-units-form.component.html',
    styleUrls: ['./ci-ship-units-form.component.scss']
})
export class CIShipUnitsFormComponent implements OnInit {

    @Input() formGroup: UntypedFormGroup;

    @Input()
    set lineItems(value: Partial<LineItemModel>[]) {
        this._lineItems.forEach(oldLineItem => {
            const newLineItem = value.find(nl => nl.itemno === oldLineItem.itemno && nl.ponumber === oldLineItem.ponumber && nl.polineno === oldLineItem.polineno);

            if (!newLineItem || newLineItem.qtyinvoiced !== oldLineItem.qtyinvoiced
                || newLineItem.description !== oldLineItem.description
                || newLineItem.location !== oldLineItem.location) {
                (this.formGroup.get('shipunits') as UntypedFormArray).controls.forEach((shipUnitForm: FormGroupTyped<ShipUnitModel>) => {
                    const boxedItemIndex = (shipUnitForm.get('items') as UntypedFormArray).controls.findIndex(itemForm => {
                        return itemForm.get('itemno').value === oldLineItem.itemno && itemForm.get('ponumber').value === oldLineItem.ponumber && itemForm.get('polineno').value === oldLineItem.polineno;
                    });
                    if (boxedItemIndex >= 0) {
                        (shipUnitForm.get('items') as UntypedFormArray).removeAt(boxedItemIndex);
                    }
                });
            }
        });

        this.canBePacked = value.every( ({vendno}) => vendno === value[0].vendno);
        this._lineItems = value;

    }
    get lineItems(): Partial<LineItemModel>[] {
        return this._lineItems;
    }
    private _lineItems: Partial<LineItemModel>[] = [];

    get shipUnitForms(): AbstractControl[] { return (this.formGroup.get('shipunits') as UntypedFormArray).controls; }

    openedBox: number;
    validQty: boolean;
    canBePacked: boolean;

    constructor(private ciForms: CommercialInvoiceFormsService) { }

    ngOnInit() {
        if (this.formGroup.value.shipunits.length > 0) {
            this.openedBox = 0;
            this.enablePacking();
        }
    }

    private shipUnitsValidator(): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
            const invalid = this.lineItems.find(lineItem => lineItem.qtyinvoiced !== this.getQtyInBoxes(lineItem));
            return invalid ? { invalidPacking: `Invalid packing for ${invalid.itemno}}.` } : null;
        };
    }

    private enablePacking() {
        this.formGroup.setValidators([this.shipUnitsValidator()]);
        this.formGroup.updateValueAndValidity();
    }

    private disablePacking() {
        this.formGroup.clearValidators();
        this.formGroup.updateValueAndValidity();
    }

    validateQtyInput(input: HTMLInputElement) {
        return Number(input.value) <= Number(input.max) && Number(input.value) >= Number(input.min);
    }

    getQtyInBoxes(lineItem: Partial<LineItemModel>) {
        let sum = 0;
        this.formGroup.value.shipunits.forEach(shipUnit => {
            shipUnit.items?.forEach(itemInBox => {
                if (lineItem.itemno === itemInBox.itemno && lineItem.ponumber === itemInBox.ponumber && lineItem.polineno === itemInBox.polineno) {
                    sum += Number(itemInBox.qty);
                }
            });
        });
        return sum;
    }

    moveItemInBox(lineItem: LineItemModel, boxIndex, qty) {
        // find existing item
        const shipUnitForm = ((this.formGroup.get('shipunits') as UntypedFormArray).at(boxIndex) as FormGroupTyped<ShipUnitModel>);
        const boxedItemForm = (shipUnitForm.get('items') as UntypedFormArray).controls.find(itemForm => {
            return itemForm.get('itemno').value === lineItem.itemno && itemForm.get('ponumber').value === lineItem.ponumber && itemForm.get('polineno').value === lineItem.polineno;
        });
        // add qty to existing boxed item or add a new item
        if (boxedItemForm) {
            boxedItemForm.get('qty').setValue(Number(boxedItemForm.get('qty').value) + Number(qty));
        } else {
            const newItemForm = this.ciForms.getShipUnitItemForm();
            newItemForm.patchValue({
                itemno: lineItem.itemno,
                lineno: lineItem.lineno,
                ponumber: lineItem.ponumber,
                polineno: lineItem.polineno,
                description: lineItem.description,
                location: lineItem.location,
                qty: Number(qty)
            });
            (shipUnitForm.get('items') as UntypedFormArray).push(newItemForm);
        }
    }

    removeItemFromBox(boxedItem: ShipUnitItemModel, boxIndex, qty) {
        const shipUnitForm = ((this.formGroup.get('shipunits') as UntypedFormArray).at(boxIndex) as FormGroupTyped<ShipUnitModel>);
        const boxedItemIndex = (shipUnitForm.get('items') as UntypedFormArray).controls.findIndex(itemForm => {
            return itemForm.get('itemno').value === boxedItem.itemno && itemForm.get('ponumber').value === boxedItem.ponumber && itemForm.get('polineno').value === boxedItem.polineno;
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

        const shipUnitForm = this.ciForms.getShipUnitForm() as FormGroupTyped<ShipUnitModel>;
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
        return this.lineItems.filter(item => this.getQtyInBoxes(item) < item.qtyinvoiced).length;
    }

    boxItemsIndividually() {
      const lastItemIndex = this.lineItems.length - 1;
      this.lineItems.forEach((lineItem: LineItemModel, itemIndex: number) =>  {
        const totalQty = lineItem.qtyinvoiced;
        const qtyAlreadyBoxed = this.getQtyInBoxes(lineItem);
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
            this.moveItemInBox(lineItem, this.openedBox, 1);
          }
        }
      });
    }
    boxAllInSameBox(){
        const lastItemIndex = this.lineItems.length - 1;
        this.openedBox = ((this.formGroup.get('shipunits') as UntypedFormArray).controls.findIndex((ctrl) => (ctrl.get('items') as UntypedFormArray).controls.length === 0));
        if (this.openedBox === -1) {
          this.addNewBox();
        }
        
        this.lineItems.forEach((lineItem: LineItemModel, itemIndex: number) =>  {
        const totalQty = lineItem.qtyinvoiced;
        const qtyAlreadyBoxed = this.getQtyInBoxes(lineItem);
        if (totalQty !== qtyAlreadyBoxed) {
          const qtyUnboxed = totalQty - qtyAlreadyBoxed;
            this.moveItemInBox(lineItem, this.openedBox, qtyUnboxed);
        }
      });
    }
}
