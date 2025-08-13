import {Component, Inject, OnInit} from '@angular/core';
import {ReturnModel} from '../../../models/return.model';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';

interface ModalData {
  rma: ReturnModel;
}

@Component({
  selector: 'app-items-preview',
  templateUrl: './return-items-preview.component.html'
})
export class ReturnItemsPreviewComponent implements OnInit {

  rma: ReturnModel;

  constructor(private dialogRef: MatDialogRef<ReturnItemsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData) { }

  ngOnInit(): void {
    this.rma = this.modalData.rma;
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
