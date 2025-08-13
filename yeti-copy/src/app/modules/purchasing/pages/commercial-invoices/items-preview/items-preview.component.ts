import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

import { CommercialInvoiceModel } from '../../../models/commercial-invoice.model';

interface ModalData {
  commercialInvoice: CommercialInvoiceModel;
}
@Component({
  selector: 'app-ci-items-preview',
  templateUrl: './items-preview.component.html'
})
export class CIItemsPreviewComponent {

  constructor(private dialogRef: MatDialogRef<CIItemsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData) {}

  cancel(): void {
    this.dialogRef.close();
  }
}
