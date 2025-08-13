import {Component, Inject, OnInit} from '@angular/core';

import { ItemModel } from '../../../../models';
import {ItemVendor} from '../../../../models/item.model';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {ItemFormsService} from '../../../../forms/item-forms.service';
import {ItemsService} from '../../../../services';
import {forkJoin, tap} from 'rxjs';

interface ModalData {
  component: ItemModel;
  index: number;
}

@Component({
  selector: 'app-component-edit-vendor',
  templateUrl: './component-edit-vendor.component.html',
  styleUrls: ['./component-edit-vendor.component.scss']
})
export class ComponentEditVendorComponent implements OnInit {

  formVendor: FormGroupTyped<ItemVendor>;
  loading: boolean;
  errorMessage: string;
  component: ItemModel;
  constructor(private dialogRef: MatDialogRef<ComponentEditVendorComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private snackBar: MatSnackBar, private itemFormService: ItemFormsService, private itemsService: ItemsService) { }

  ngOnInit() {
    this.loading = true;
    this.formVendor = this.itemFormService.getNewVendorForm();

    forkJoin([
      this.itemsService.getItem(this.modalData.component._id, { lock: 'true' }).pipe(tap((component: ItemModel) => this.component = component))
    ]).toPromise().then((item) => {
      if (this.modalData.component.audttime < this.component.audttime) {
        this.dialogRef.close();
        this.snackBar.open('There is a new version of this component. Please refresh first and try again.', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
      } else if (this.modalData.index >= 0) {
        this.formVendor.patchValue(this.component.vendors[this.modalData.index]);
        this.formVendor.markAllAsTouched();
      }
    }).catch((res: any) => {
      const errorMsg = res?.error?.message ? res.error.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMsg, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  setVendor(vendor) {
    if (this.component.vendors.findIndex(curr => curr.vendorid === vendor.id) >= 0) {
      this.errorMessage = 'Vendor already in the list of vendors for this component.';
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
      this.component.vendors[this.modalData.index] = this.formVendor.value;
    } else {
      this.component.vendors.push(this.formVendor.value);
    }

    this.itemsService.update(this.component).toPromise().then((newComponent) => {
      this.dialogRef.close(newComponent);
      this.snackBar.open('Component was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res: any) => {
      this.errorMessage = res.error?.message || 'Component could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.itemsService.getItem(this.component._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }

}
