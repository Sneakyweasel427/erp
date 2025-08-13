import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ItemModel, ItemVendor } from 'src/app/modules/inventory/models/item.model';
import { ItemsService } from 'src/app/modules/inventory/services';
import { ItemFormsService } from 'src/app/modules/inventory/forms/item-forms.service';
import { forkJoin, tap } from 'rxjs';

interface ModalData {
  item: ItemModel;
  index: number;
}

@Component({
  selector: 'app-item-edit-vendor',
  templateUrl: './item-edit-vendor.component.html'
})
export class ItemEditVendorComponent implements OnInit {

  formVendor: FormGroupTyped<ItemVendor>;
  loading: boolean;
  errorMessage: string;
  item: ItemModel;

  constructor(private dialogRef: MatDialogRef<ItemEditVendorComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private snackBar: MatSnackBar, private itemFormService: ItemFormsService, private itemsService: ItemsService) { }

  ngOnInit() {
    this.loading = true;
    this.formVendor = this.itemFormService.getNewVendorForm();

    forkJoin([
      this.itemsService.getItem(this.modalData.item._id, { lock: 'true' }).pipe(tap((item: ItemModel) => this.item = item))
    ]).toPromise().then((item) => {
      if (this.modalData.item.audttime < this.item.audttime) {
        this.dialogRef.close();
        this.snackBar.open('There is a new version of this item. Please refresh first and try again.', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
      } else if (this.modalData.index >= 0) {
        this.formVendor.patchValue(this.item.vendors[this.modalData.index]);
        this.formVendor.markAllAsTouched();
      }
    }).catch((res: any) => {
      const errorMsg = res?.error?.message ? res.error.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMsg, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  setVendor(vendor) {
    if (this.item.vendors.findIndex(curr => curr.vendorid === vendor.id) >= 0) {
      this.errorMessage = 'Vendor already in the list of vendors for this item.';
      return;
    } else {
      this.errorMessage = null;

      this.formVendor.patchValue({
        vendorid: vendor.id,
        vendorname: vendor.name,
        country: vendor.country
      });
    }
  }

  save() {
    if (this.formVendor.invalid) {
      this.formVendor.markAllAsTouched();
      return;
    }

    this.loading = true;

    if (this.modalData.index >= 0) {
      this.item.vendors[this.modalData.index] = this.formVendor.value;
    } else {
      this.item.vendors.push(this.formVendor.value);
    }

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
