import { Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { UntypedFormArray, Validators } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { lastValueFrom } from 'rxjs';

import { ItemLocationModel } from 'src/app/modules/inventory/models';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { CommercialInvoiceFormsService } from '../../forms/commercial-invoice-forms.service';
import { LineItemModel } from '../../models/commecrial-invoice/line-item.model';
import { LineItemModel as POLineItemModel } from '../../models/purchase-order/line-item.model';
import { PurchaseOrderModel } from '../../models/purchase-order.model';
import { PurchaseOrdersService } from '../../services/purchase-orders.service';
import { SelectionModel } from '@angular/cdk/collections';

@Component({
    selector: 'app-ci-items-form',
    templateUrl: './ci-items-form.component.html',
    styleUrls: ['./ci-items-form.component.scss']
})
export class CIItemsFormComponent implements OnInit {

    @Input() formGroup: FormGroup;
    @Input() locations: ItemLocationModel[];

    @ViewChild('poItemsListTpl') poItemsListTpl: TemplateRef<any>;

    searching: boolean;
    purchaseOrders: PurchaseOrderModel[];
    dialogRef: MatDialogRef<DialogComponent>;

    poItemForms: FormGroupTyped<Partial<LineItemModel>>[] = [];
    poItemFormsCheked: FormArrayTyped<FormGroupTyped<Partial<LineItemModel>>>;

    selectedPos = new SelectionModel(true, []);

    get lineItemForms(): AbstractControl[] { return (this.formGroup.get('items') as UntypedFormArray).controls; }

    constructor(public dialog: MatDialog, private snackBar: MatSnackBar, private purchaseOrdersService: PurchaseOrdersService, private poShipmentFormsService: CommercialInvoiceFormsService) { }

    ngOnInit(): void { }

    searchForPurchaseOrders(searchValue: string, poListTpl, poItemsListTpl) {
        this.searching = true;

        this.purchaseOrdersService.getCollectionHandler().setFilter('items.qtybackord gt 0').setSearch(searchValue).request().then((purchaseOrders: PurchaseOrderModel[]) => {
                this.purchaseOrders = purchaseOrders;
                this.dialogRef = this.dialog.open(DialogComponent, {
                    panelClass: ['dialog-size-large', 'full-width-content'],
                    disableClose: true,
                    data: {
                        header: 'Select Purchase Order',
                        content: poListTpl,
                        buttons: [
                            { text: 'Cancel', cssClass: 'bg-primary-100', role: 'cancel' },
                            {
                                text: 'Select PO(s)', 
                                color: 'accent', 
                                handler: () => {
                                   this.selectItemsFromSelectedPos();
                                }
                            }
                        ]
                    }
                });
                lastValueFrom(this.dialogRef.afterClosed()).then(() => {
                    this.selectedPos.clear();
                });
        }).catch((res: any) => {
            this.snackBar.open(res.error.message || 'There was an error', null, { panelClass: ['bg-accent-600', 'text-white'], duration: 6000 });
        }).finally(() => {
            this.searching = false;
        });
    }

    selectAllPos(checked: boolean) {
        if (checked) {
          this.purchaseOrders.forEach((po: PurchaseOrderModel) => this.selectedPos.select(po));
        } else {
          this.selectedPos.clear();
        }
    }
    
    selectPo(po: PurchaseOrderModel, checked) {
        checked ? this.selectedPos.select(po) : this.selectedPos.deselect(po);
    }

    selectAllItems(checked: boolean) {
        if (checked) {
            this.poItemForms.forEach((item: FormGroupTyped<Partial<LineItemModel>>) =>   {
                this.checkOrUncheckPOItemForm(item,true);
            });
        } else {
            this.poItemFormsCheked.clear();
        }
    }

    itemIsSelected(itemForm: FormGroupTyped<Partial<LineItemModel>>): boolean {
        return  this.poItemFormsCheked.controls.findIndex(ctrl => ctrl.get('itemno')?.value === itemForm.get('itemno')?.value) > -1;
    }
    
    selectItemsFromSelectedPos(){
        this.selectedPos.selected.forEach((po: PurchaseOrderModel)=>{
            this.selectPurchaseOrder(po);
        });

        this.poItemFormsCheked = new UntypedFormArray([]);

        this.dialogRef = this.dialog.open(DialogComponent, {
            panelClass: ['dialog-size-large', 'full-width-content'],
            disableClose: true,
            data: {
                header: 'Select Items',
                content: this.poItemsListTpl,
                buttons: [
                    { text: 'Cancel', cssClass: 'bg-primary-100', role: 'cancel' },
                    {
                        text: 'Add Items', color: 'accent', handler: () => {
                            this.poItemFormsCheked.markAllAsTouched();
                            if (this.poItemFormsCheked.invalid) { return false; }

                            this.poItemFormsCheked.controls.forEach((lineItemForm) => (this.formGroup.get('items') as UntypedFormArray).push(lineItemForm));
                            this.formGroup.updateValueAndValidity();
                        }
                    }
                ]
            }
        });

        lastValueFrom(this.dialogRef.afterClosed()).then(() => {
            this.poItemForms = [];
            this.selectedPos.clear();
            this.poItemFormsCheked.clear();
        });
    }

    selectPurchaseOrder(purchaseOrder) {
        if (this.dialogRef) { this.dialogRef.close(); } // close previous dialog if open

        purchaseOrder.items.filter((item)=>item.qtybackord > 0).forEach((lineItem: POLineItemModel) => {
            const lineItemForm = this.poShipmentFormsService.getLineItemForm();
            lineItemForm.get('qtyinvoiced').addValidators(Validators.max(lineItem.qtybackord));
            lineItemForm.updateValueAndValidity();
            lineItemForm.patchValue({
                description: lineItem.description,
                venditmno: lineItem.venditmno,
                location: lineItem.location,
                stockitem: lineItem.stockitem,
                ponumber: purchaseOrder._id,
                polineno: lineItem.lineno,
                vendno: lineItem.vendno,
                qtyoutstanding: lineItem.qtybackord,
                itemno: lineItem.itemno,
                qtyinvoiced: lineItem.qtybackord,
                qtyorder: lineItem.qtyorder,
                factor: lineItem.factor,
                unitprice: lineItem.unitprice,
                uom: lineItem.uom,
                priceover: lineItem.priceover,
                discper: lineItem.discper,
                comments: lineItem.comments,
                instructions: lineItem.instructions,
                orderno: purchaseOrder.orderno,
                custname: purchaseOrder.custname,
                custno: purchaseOrder.custno
            });
            this.poItemForms.push(lineItemForm);
        });
    }

    checkOrUncheckPOItemForm(lineItemForm: FormGroupTyped<Partial<LineItemModel>>, checkboxValue: boolean) {
        if (true === checkboxValue) {
            this.poItemFormsCheked.push(lineItemForm);
        } else {
            const index = this.poItemFormsCheked.controls.findIndex(ctrl => ctrl.get('itemno')?.value === lineItemForm.get('itemno')?.value);
            this.poItemFormsCheked.removeAt(index);
        }
    }

    removeLineItem(index) {
        (this.formGroup.get('items') as UntypedFormArray).removeAt(index);
        this.formGroup.updateValueAndValidity();
    }
}
