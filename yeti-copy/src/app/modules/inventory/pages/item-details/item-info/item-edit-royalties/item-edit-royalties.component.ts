import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, tap } from 'rxjs';

import { ItemModel } from 'src/app/modules/inventory/models';
import { ItemVendorSplit } from 'src/app/modules/inventory/models/item.model';
import { ItemsService } from 'src/app/modules/inventory/services';
import { ItemFormsService } from 'src/app/modules/inventory/forms/item-forms.service';

interface ModalData {
  item: ItemModel | string;
}

@Component({
  selector: 'app-item-edit-item-royalties',
  templateUrl: './item-edit-royalties.component.html'
})
export class ItemEditRoyaltiesComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  item: ItemModel;

  formRoyalties: FormGroupTyped<Partial<ItemModel>>;

  constructor(private dialogRef: MatDialogRef<ItemEditRoyaltiesComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private formsService: ItemFormsService, private itemsService: ItemsService, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loading = true;
    this.formRoyalties = this.formsService.getRoyaltiesForm();

    const itemId = this.modalData.item instanceof (ItemModel) ? this.modalData.item._id : this.modalData.item;

    forkJoin([
        this.itemsService.getItem(itemId, { lock: 'true' }).pipe(tap((item: ItemModel) => this.item = item))
    ]).toPromise().then((item) => {
        this.item.royalties.vendors.forEach(() => {
          (this.formRoyalties.get('royalties.vendors') as FormArrayTyped<ItemVendorSplit>).push(this.formsService.getNewRoyaltiesVendorForm());
        });
        this.formRoyalties.patchValue(this.item);
        this.formRoyalties.markAllAsTouched();
    }).catch((res: any) => {
        const errorMsg = res?.error?.message ? res.error.message : 'There was an error';
        this.dialogRef.close();
        this.snackBar.open(errorMsg, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.formRoyalties.invalid) {
      this.formRoyalties.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.item.hydrate(this.formRoyalties.value);
    this.itemsService.update(this.item).toPromise().then((newItem) => {
        this.dialogRef.close(newItem);
        this.snackBar.open('Item was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res: any) => {
        this.errorMessage = res.error?.message ? res.error?.message : 'Item could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.itemsService.getItem(this.item._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
