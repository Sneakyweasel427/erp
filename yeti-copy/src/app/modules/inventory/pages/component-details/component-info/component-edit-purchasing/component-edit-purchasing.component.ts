import {Component, Inject, OnInit} from '@angular/core';
import { ItemModel } from '../../../../models';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {ItemsService} from '../../../../services';
import {MatSnackBar} from '@angular/material/snack-bar';
import {ItemFormsService} from '../../../../forms/item-forms.service';
import {forkJoin, tap} from 'rxjs';

interface ModalData {
  component: ItemModel | string;
}
@Component({
  selector: 'app-component-edit-purchasing',
  templateUrl: './component-edit-purchasing.component.html',
  styleUrls: ['./component-edit-purchasing.component.scss']
})
export class ComponentEditPurchasingComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  component: ItemModel;
  formPurchasing: FormGroupTyped<Partial<ItemModel>>;
  constructor(private dialogRef: MatDialogRef<ComponentEditPurchasingComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private itemsService: ItemsService, private snackBar: MatSnackBar, private itemFormsService: ItemFormsService) { }

  ngOnInit() {
    this.loading = true;
    this.formPurchasing = this.itemFormsService.getPurchasingForm();

    const componentId = this.modalData.component instanceof (ItemModel) ? this.modalData.component._id : this.modalData.component;
    forkJoin([
      this.itemsService.getItem(componentId, { lock: 'true' }).pipe(tap((component: ItemModel) => this.component = component))
    ]).toPromise().then((item) => {
      this.formPurchasing.patchValue(this.component);
      this.formPurchasing.markAllAsTouched();
    }).catch((res: any) => {
      const errorMsg = res?.error?.message ? res.error.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMsg, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.formPurchasing.invalid) {
      this.formPurchasing.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.component.hydrate(this.formPurchasing.value);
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
