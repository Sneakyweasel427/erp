import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UntypedFormBuilder } from '@angular/forms';
import { tap, map } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { ItemModel } from 'src/app/modules/inventory/models';
import { ItemsService } from 'src/app/modules/inventory/services';
import { InputConfig } from 'src/app/shared/components/input-dynamic/input-dynamic.component';

interface ModalData {
    item: ItemModel | string;
    group: ItemModel['attributesList'][0];
}

@Component({
    selector: 'app-item-edit-custom-attributes',
    templateUrl: './item-edit-custom-attributes.component.html'
})
export class ItemEditCustomAttributesComponent implements OnInit {

    loading: boolean;
    errorMessage: string;
    item: ItemModel;
    group: ItemModel['attributesList'][0];

    formCustomAttributes: FormGroupTyped<Partial<ItemModel>>;
    inputs: InputConfig[];

    constructor(private dialogRef: MatDialogRef<ItemEditCustomAttributesComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
                private itemsService: ItemsService, private snackBar: MatSnackBar, private fb: UntypedFormBuilder) { }

    ngOnInit() {
        this.loading = true;

        const itemId = this.modalData.item instanceof ItemModel ? this.modalData.item._id : this.modalData.item;
        this.group = this.modalData.group;

        forkJoin([
            this.itemsService.getItem(itemId, { lock: 'true' }).pipe(tap((item: ItemModel) => this.item = item)),
            this.itemsService.getCustomAttributes().pipe(
                map(groups => groups.find(gr => gr._id === this.group._id)),
                tap(response => this.inputs = Object.values(response.attributes).map((attr: any) => Object.assign({ name: attr.field, label: attr.label }, attr.input)))
            )
        ]).toPromise().catch((res: any) => {
            const errorMsg = res?.error?.message ? res.error.message : 'There was an error';
            this.dialogRef.close();
            this.snackBar.open(errorMsg, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        }).finally(() => this.loading = false);
    }

    prepareForm(formGroup) {
        const innerForm = {};
        innerForm[this.group._id] = formGroup;
        this.formCustomAttributes = this.fb.group({
            attributes: this.fb.group(innerForm)
        });

        this.formCustomAttributes.patchValue(this.item);
        this.formCustomAttributes.markAllAsTouched();
    }

    save() {
        if (this.formCustomAttributes.invalid) {
          this.formCustomAttributes.markAllAsTouched();
          return;
        }

        this.loading = true;
        this.item.hydrate(this.formCustomAttributes.value);
        this.itemsService.update(this.item).toPromise().then((item: ItemModel) => {
            this.dialogRef.close(item);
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
