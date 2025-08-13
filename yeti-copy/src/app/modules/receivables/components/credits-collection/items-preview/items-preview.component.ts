import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CreditModel } from '../../../models';

interface ModalData {
  credit: CreditModel;
}
@Component({
  selector: 'app-credit-items-preview',
  templateUrl: './items-preview.component.html'
})
export class CreditItemsPreviewComponent implements OnInit {

  constructor(private dialogRef: MatDialogRef<CreditItemsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData) { }

  ngOnInit(): void { }

  cancel(): void {
    this.dialogRef.close();
  }

}
