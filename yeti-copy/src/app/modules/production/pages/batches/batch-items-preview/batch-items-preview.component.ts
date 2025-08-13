import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AuthService } from 'src/app/core/services';
import { BatchItemModel, BatchModel } from '../../../models/batch.model';

interface ModalData {
  batch: BatchModel;
}


@Component({
  selector: 'app-batch-items-preview',
  templateUrl: './batch-items-preview.component.html' 
})
export class BatchItemsPreviewComponent implements OnInit {

  batch: BatchModel;
  batchItems:any = [];
  loading: boolean;

  constructor(private dialogRef: MatDialogRef<BatchItemsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private dialog: MatDialog,
              private authService: AuthService) { }

  ngOnInit(): void {
    this.batch = this.modalData.batch;
    this.batch.purchaseorders.forEach((item:any)=> {
    item.items.forEach(elem => {
      this.batchItems.push({
        ponumber: item.ponumber,
        custname: item.custname,
        custno: item.custno,
        item: elem
      })
    })
    })
  }

  cancel(): void {
    this.dialogRef.close();
  }

}
