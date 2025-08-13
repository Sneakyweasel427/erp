import {Component, Inject, OnInit} from '@angular/core';
import {AdjustmentModel} from '../../../models';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';

interface ModalData {
  adjustment: AdjustmentModel;
}

@Component({
  selector: 'app-adjustments-item-preview',
  templateUrl: './adjustment-items-preview.component.html'
})
export class AdjustmentItemsPreviewComponent implements OnInit {

  adjustment: AdjustmentModel;

  constructor(private dialogRef: MatDialogRef<AdjustmentItemsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData) { }

  ngOnInit(): void {
    this.adjustment = this.modalData.adjustment;
  }

  cancel(): void {
    this.dialogRef.close();
  }

}
