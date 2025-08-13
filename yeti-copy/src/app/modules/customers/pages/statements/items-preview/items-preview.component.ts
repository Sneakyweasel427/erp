import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { lastValueFrom } from 'rxjs';

import { CustomerModel } from '../../../models';
import { ReportsService } from '../../../../reports/services/reports.service';

interface ModalData {
  customer: CustomerModel;
}

@Component({
  selector: 'app-statement-items-preview',
  templateUrl: './items-preview.component.html'
})
export class StatementItemsPreviewComponent implements OnInit {

  customer: CustomerModel;
  report: any;
  pageReady: boolean;


  constructor(private dialogRef: MatDialogRef<StatementItemsPreviewComponent>, private reportsService: ReportsService,
              @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private dialog: MatDialog, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.customer = this.modalData.customer;
    const reportParams = `custno=${this.modalData.customer._id}`;

    lastValueFrom(this.reportsService.runReport('customer-statement', reportParams)).then(response => {
      this.report = Object.values(response.data)[0][0];
    }).catch((res) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    }).finally(() => {
      this.pageReady = true;
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
