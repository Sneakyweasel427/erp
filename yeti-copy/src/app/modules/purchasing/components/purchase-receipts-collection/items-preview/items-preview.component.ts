import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

import { PurchaseReceiptModel } from '../../../models/purchase-receipt.model';

interface ModalData {
  receipt: PurchaseReceiptModel;
}
@Component({
  selector: 'app-items-preview',
  templateUrl: './items-preview.component.html'
})
export class PurchaseReceiptsItemsPreviewComponent {

  constructor(private dialogRef: MatDialogRef<PurchaseReceiptsItemsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData) {}


  cancel(): void {
    this.dialogRef.close();
  }
}
