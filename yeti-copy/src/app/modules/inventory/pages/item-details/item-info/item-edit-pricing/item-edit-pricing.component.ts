import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, tap } from 'rxjs';

import { ItemModel, ItemPrice } from 'src/app/modules/inventory/models/item.model';
import { ItemFormsService } from 'src/app/modules/inventory/forms/item-forms.service';
import { ItemsService } from 'src/app/modules/inventory/services';
import { ItemPriceModel } from 'src/app/modules/inventory/models';
import { ConfirmActionComponent } from '../../../../../../shared/components/confirm-action/confirm-action.component';

interface ModalData {
  item: ItemModel;
  index: number;
}

@Component({
  selector: 'app-item-edit-pricing',
  templateUrl: './item-edit-pricing.component.html'
})
export class ItemEditPricingComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  item: ItemModel;
  priceLists: ItemPriceModel[];

  formPricing: FormGroupTyped<ItemPrice>;

  constructor(private dialogRef: MatDialogRef<ItemEditPricingComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private snackBar: MatSnackBar, private itemFormService: ItemFormsService, private itemsService: ItemsService,
              private dialog: MatDialog) { }

  ngOnInit() {
    this.loading = true;
    this.formPricing = this.itemFormService.getNewPriceForm();

    forkJoin([
      this.itemsService.getItem(this.modalData.item._id, { lock: 'true' }).pipe(tap((item: ItemModel) => this.item = item)),
      this.itemsService.getItemPriceList().pipe(tap((priceLists: ItemPriceModel[]) => this.priceLists = priceLists))
    ]).toPromise().then((item) => {
      if (this.modalData.item.audttime < this.item.audttime) {
        this.dialogRef.close();
        this.snackBar.open('There is a new version of this item. Please refresh first and try again.', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
      } else {
        this.formPricing.patchValue(this.item.price[this.modalData.index]);
      }
    }).catch((res: any) => {
      const errorMsg = res?.error?.message ? res.error.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMsg, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  onSaveClicked() {
    if (this.formPricing.invalid) {
      this.formPricing.markAllAsTouched();
      return;
    }
    this.loading = true;
    if (this.modalData.index > this.item.price.length - 1) {
      const priceExists = this.item.price.find((priceList) => priceList.pricelist === this.formPricing.get('pricelist').value);
      if (priceExists) {
        const dialogRef = this.dialog.open(ConfirmActionComponent, {
          disableClose: true,
          data: {
            header: 'Update existing price list?',
            description: `A ${this.formPricing.get('pricelist').value} price has already been set. Are you sure you want to update it?`,
            pattern: 'confirm',
            patternLabel: `Type "confirm" to update the ${this.formPricing.get('pricelist').value} price`
          }
        });
        dialogRef.afterClosed().subscribe((data) => {
          if (data) {
            this.modalData.index = this.item.price.findIndex((priceList) => priceList.pricelist === this.formPricing.get('pricelist').value);
            this.save();
          } else {
            this.loading = false;
            return;
          }
        });
      } else {
        this.save();
      }
    } else {
      this.save();
    }
  }

  save() {
    this.item.price[this.modalData.index] = this.formPricing.value;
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
