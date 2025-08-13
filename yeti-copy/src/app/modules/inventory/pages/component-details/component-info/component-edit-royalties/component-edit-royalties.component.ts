import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, tap } from 'rxjs';

import { ItemModel } from '../../../../models';
import { ItemFormsService } from '../../../../forms/item-forms.service';
import { ItemsService } from '../../../../services';
import { ItemVendorSplit } from '../../../../models/item.model';

interface ModalData {
  component: ItemModel | string;
}
@Component({
  selector: 'app-component-edit-royalties',
  templateUrl: './component-edit-royalties.component.html',
  styleUrls: ['./component-edit-royalties.component.scss']
})
export class ComponentEditRoyaltiesComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  component: ItemModel;

  formRoyalties: FormGroupTyped<Partial<ItemModel>>;
  constructor(private dialogRef: MatDialogRef<ComponentEditRoyaltiesComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private formsService: ItemFormsService, private itemsService: ItemsService, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loading = true;
    this.formRoyalties = this.formsService.getRoyaltiesForm();

    const componentId = this.modalData.component instanceof (ItemModel) ? this.modalData.component._id : this.modalData.component;

    forkJoin([
      this.itemsService.getItem(componentId, { lock: 'true' }).pipe(tap((component: ItemModel) => this.component = component))
    ]).toPromise().then((item) => {
      this.component.royalties.vendors.forEach(() => {
        (this.formRoyalties.get('royalties.vendors') as FormArrayTyped<ItemVendorSplit>).push(this.formsService.getNewRoyaltiesVendorForm());
      });
      this.formRoyalties.patchValue(this.component);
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
    this.component.hydrate(this.formRoyalties.value);
    this.itemsService.update(this.component).toPromise().then((newComponent) => {
      this.dialogRef.close(newComponent);
      this.snackBar.open('Component was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Component could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.itemsService.getItem(this.component._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }

}
