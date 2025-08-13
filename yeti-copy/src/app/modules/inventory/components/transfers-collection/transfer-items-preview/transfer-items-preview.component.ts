import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { TransferModel } from '../../../models';

interface ModalData {
  transfer: TransferModel;
}

@Component({
  selector: 'app-transfers-item-preview',
  templateUrl: './transfer-items-preview.component.html'
})
export class TransferItemsPreviewComponent implements OnInit {

  transfer: TransferModel;

  constructor(private dialogRef: MatDialogRef<TransferItemsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData) { }

  ngOnInit(): void {
    this.transfer = this.modalData.transfer;
  }

  cancel(): void {
    this.dialogRef.close();
  }

}
