import { Component, OnInit, Inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UntypedFormArray } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { tap } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { ItemLocationModel, ItemPriceModel } from '../../../../inventory/models';
import { RequisitionFormsService } from '../../../forms/requisition-forms.service';
import { ItemsService } from '../../../../inventory/services';
import { PurchaseReceiptModel } from '../../../models/purchase-receipt.model';
import { PurchaseReceiptsService } from '../../../services/purchase-receipts.service';
import { PurchaseReceiptFormsService } from '../../../forms/purchase-receipt-forms.service';
import { LineItemModel, PurchaseReceiptMiscModel } from '../../../models/purchase-receipt/line-item.model';

interface ModalData {
  receipt: PurchaseReceiptModel;
}

@Component({
  selector: 'app-purchase-receipt-edit-items',
  templateUrl: './purchase-receipt-edit-items.component.html',
  styleUrls: ['./purchase-receipt-edit-items.component.scss']
})
export class PurchaseReceiptEditItemsComponent implements OnInit {

  formGroup: FormGroupTyped<Partial<PurchaseReceiptModel>>;

  receipt: PurchaseReceiptModel;
  itemLocations: ItemLocationModel[];
  priceLists: ItemPriceModel[];

  loading: boolean;
  errorMessage: string;

  constructor(public dialogRef: MatDialogRef<PurchaseReceiptModel>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private snackBar: MatSnackBar,
              private purcaseReceiptsFormsService: PurchaseReceiptFormsService, private itemsService: ItemsService, private purcaseReceiptsService: PurchaseReceiptsService) { }

  ngOnInit() {
    this.loading = true;
    this.receipt = this.modalData.receipt;

    this.formGroup = this.purcaseReceiptsFormsService.getCreateForm();

    this.purcaseReceiptsService.getPurchaseReceipt(this.modalData.receipt._id, {lock: 'true'}).toPromise().then((receipt) => {
      this.receipt = receipt;
      this.formGroup.patchValue(this.receipt);
      this.receipt.items.forEach((item)=>{
        const lineItem = new LineItemModel().hydrate(item);
        const newItemForm = this.purcaseReceiptsFormsService.getReceiptItemForm() as FormGroupTyped<LineItemModel>;
        newItemForm.patchValue(lineItem);
        newItemForm.valueChanges.subscribe(values => lineItem.hydrate(values));
        (this.formGroup.get('items') as UntypedFormArray).push(newItemForm);
       });

       this.receipt.misc.forEach((item)=>{
        const lineItem = new PurchaseReceiptMiscModel().hydrate(item);
        const newItemForm = this.purcaseReceiptsFormsService.getMiscItemForm() as FormGroupTyped<PurchaseReceiptMiscModel>;
        newItemForm.patchValue(lineItem);
        newItemForm.valueChanges.subscribe(values => lineItem.hydrate(values));
        (this.formGroup.get('misc') as UntypedFormArray).push(newItemForm);
       })

      this.loading = false;
      
    }).catch((res) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    });
  }


  save() {
    this.formGroup.markAllAsTouched();
    if (this.formGroup.invalid) { return; }

    this.loading = true;
    
    this.receipt.hydrate(this.formGroup.value);

    this.purcaseReceiptsService.update(this.receipt).toPromise().then((newRequisition) => {
      this.dialogRef.close(newRequisition);
      this.snackBar.open('Receipt items were updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res) => {
      this.errorMessage = res.error?.message || 'Receipt items could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.purcaseReceiptsService.getPurchaseReceipt(this.receipt._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
