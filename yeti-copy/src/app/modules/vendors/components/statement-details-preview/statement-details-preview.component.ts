import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { lastValueFrom } from 'rxjs';
import { tap } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ReportsService } from '../../../reports/services/reports.service';
import { VendorModel } from '../../models';

interface ModalData {
  _id: string;
}

@Component({
  selector: 'app-statement-details-preview',
  templateUrl: './statement-details-preview.component.html'
})
export class StatementDetailsPreviewComponent implements OnInit {

  vendor: VendorModel;

  pageReady: boolean;
  reportResponse: any;
  report: any;
  tableColumns: string[] = ['docno', 'docdate', 'po', 'duedate', 'totalamount', 'amountdue'];

  constructor(private dialogRef: MatDialogRef<StatementDetailsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private dialog: MatDialog, private reportsService: ReportsService, private snackBar: MatSnackBar) {
  }

  ngOnInit(): void {
    const reportParams = `vendno=${this.modalData._id}`;

    lastValueFrom(this.reportsService.runReport('vendor-statement', reportParams).pipe(tap(report => this.reportResponse = Object.values(report.data))))
      .then(response => {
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
