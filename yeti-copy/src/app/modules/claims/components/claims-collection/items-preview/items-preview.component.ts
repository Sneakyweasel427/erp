import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { ClaimModel } from '../../../models/claim.model';

interface ModalData {
  claim: ClaimModel;
}

@Component({
  selector: 'app-claim-items-preview',
  templateUrl: './items-preview.component.html'
})
export class ClaimItemsPreviewComponent implements OnInit {

  claim: ClaimModel;

  constructor(private dialogRef: MatDialogRef<ClaimItemsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData) { }

  ngOnInit(): void {
    this.claim = this.modalData.claim;
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
