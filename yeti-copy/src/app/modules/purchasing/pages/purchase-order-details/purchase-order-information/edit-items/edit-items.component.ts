import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, lastValueFrom, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { PurchaseOrdersService } from 'src/app/modules/purchasing/services/purchase-orders.service';
import { PurchaseOrderModel } from 'src/app/modules/purchasing/models/purchase-order.model';
import { ItemLocationModel } from 'src/app/modules/inventory/models';
import { PurchaseOrderFormsService } from 'src/app/modules/purchasing/forms/purchase-order-forms.service';
import { LocationsService } from 'src/app/modules/inventory/services';

interface ModalData {
    purchaseOrder: PurchaseOrderModel | string;
}

@Component({
    selector: 'app-po-edit-items',
    templateUrl: './edit-items.component.html'
})
export class POEditItemsComponent implements OnInit {

    formItems: FormGroupTyped<Partial<PurchaseOrderModel>>;

    loading: boolean;
    errorMessage: string;

    purchaseOrder: PurchaseOrderModel;

    // Dependencies
    locations: ItemLocationModel[];

    constructor(private dialogRef: MatDialogRef<POEditItemsComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private poService: PurchaseOrdersService,
                private snackBar: MatSnackBar, private poFormsService: PurchaseOrderFormsService, private locationsService: LocationsService) { }

    ngOnInit() {
        this.loading = true;

        this.formItems = this.poFormsService.getItemsForm();

        const poId = this.modalData.purchaseOrder instanceof PurchaseOrderModel ? this.modalData.purchaseOrder._id : this.modalData.purchaseOrder;

        lastValueFrom(this.poService.getPurchaseOrder(poId, { lock: 'true' })).then((purchaseOrder) => {
            this.purchaseOrder = purchaseOrder;
            this.fetchFormsRequiredData();
        }).catch((res: any) => {
            this.dialogRef.close();
            this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        });
    }

    fetchFormsRequiredData() {
        lastValueFrom(forkJoin([
            this.locationsService.getLocations().pipe(tap(locations => this.locations = locations)),
        ])).then(() => {
            this.purchaseOrder.items.forEach(() => (this.formItems.get('items') as FormArray).push(this.poFormsService.getLineItemForm()));
            this.formItems.patchValue(this.purchaseOrder);
            this.formItems.markAllAsTouched();
        }).catch((res: any) => {
            this.dialogRef.close();
            this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        }).finally(() => this.loading = false);
    }

    save() {
        this.formItems.markAllAsTouched();
        if (this.formItems.invalid) { return; }

        this.loading = true;

        lastValueFrom(this.poService.update(this.purchaseOrder)).then((newPurchaseOrder) => {
            this.dialogRef.close(newPurchaseOrder);
            this.snackBar.open('Purchase Order items were updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
        }).catch((res: any) => {
            this.errorMessage = res.error?.message || 'Purchase Order items could not be updated. Try again later.';
        }).finally(() => this.loading = false);
    }

    cancel(): void {
        lastValueFrom(this.poService.getPurchaseOrder(this.purchaseOrder._id, { lock: 'false' }));
        this.dialogRef.close();
    }
}
