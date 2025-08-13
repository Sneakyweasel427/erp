import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

import { RequisitionModel } from '../../../models/requisition.model';

interface ModalData {
  requisition: RequisitionModel;
}

@Component({
  selector: 'app-items-preview',
  templateUrl: './items-preview.component.html'
})
export class RequisitionItemsPreviewComponent {

  constructor(private dialogRef: MatDialogRef<RequisitionItemsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData) {}

  cancel(): void {
    this.dialogRef.close();
  }
}
