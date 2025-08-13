import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { InvoiceModel } from '../../../models';

interface ModalData {
  invoice: InvoiceModel;
}

@Component({
  selector: 'app-invoice-items-preview',
  templateUrl: './items-preview.component.html'
})
export class InvoiceItemsPreviewComponent implements OnInit {

  constructor(private dialogRef: MatDialogRef<InvoiceItemsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData) { }

  ngOnInit(): void { }

  cancel(): void {
    this.dialogRef.close();
  }
}
