import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ItemModel } from 'src/app/modules/inventory/models';
import { ItemsService } from 'src/app/modules/inventory/services';
import { ItemFormsService } from 'src/app/modules/inventory/forms/item-forms.service';
import { forkJoin, tap } from 'rxjs';

interface ModalData {
    item: ItemModel | string;
}

@Component({
    selector: 'app-item-edit-ecomm-settings',
    templateUrl: './item-edit-ecomm-settings.component.html'
})
export class ItemEditEcommSettingsComponent implements OnInit {

    loading: boolean;
    errorMessage: string;
    item: ItemModel;
    ecommIds: string[];

    formEcomm: FormGroupTyped<Partial<ItemModel>>;

    constructor(private dialogRef: MatDialogRef<ItemEditEcommSettingsComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
                private itemsService: ItemsService, private snackBar: MatSnackBar, private itemFormsService: ItemFormsService) { }

    ngOnInit() {
        this.loading = true;
        this.formEcomm = this.itemFormsService.getEcommSettingsForm();

        const itemId = this.modalData.item instanceof (ItemModel) ? this.modalData.item._id : this.modalData.item;

        forkJoin([
            this.itemsService.getItem(itemId, { lock: 'true' }).pipe(tap((item: ItemModel) => this.item = item)),
            this.itemsService.getEcommIds().pipe(tap((ecommIds) => this.ecommIds = ecommIds))
        ]).toPromise().then((item) => {
            this.formEcomm.patchValue(this.item);
            this.formEcomm.markAllAsTouched();
        }).catch((res: any) => {
            const errorMsg = res?.error?.message ? res.error.message : 'There was an error';
            this.dialogRef.close();
            this.snackBar.open(errorMsg, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        }).finally(() => this.loading = false);
    }

    save() {
        if (this.formEcomm.invalid) {
          this.formEcomm.markAllAsTouched();
          return;
        }

        this.loading = true;
        this.item.hydrate(this.formEcomm.value);
        this.itemsService.update(this.item).toPromise().then((newItem) => {
            this.dialogRef.close(newItem);
            this.snackBar.open('Item was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
        }).catch((res: any) => {
            this.errorMessage = res.error?.message || 'Item could not be updated. Try again later.';
        }).finally(() => this.loading = false);
    }

    cancel(): void {
        this.itemsService.getItem(this.item._id, { lock: 'false' }).toPromise();
        this.dialogRef.close();
    }
}
