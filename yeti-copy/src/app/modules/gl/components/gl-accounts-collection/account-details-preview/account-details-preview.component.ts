import { Component, Inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UntypedFormBuilder } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { GlAccountModel } from '../../../models/gl-account.model';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { GlJournalService } from '../../../services/gl-journal.service';
import { GlJournalEntryModel } from '../../../models/gl-journal-entry.model';
import { DocumentDetailsPreviewComponent } from './document-details-preview/document-details-preview.component';

interface ModalData {
  account: GlAccountModel;
}
@Component({
  selector: 'app-gl-account-details-preview',
  templateUrl: './account-details-preview.component.html'
})
export class GlAccountDetailsPreviewComponent implements OnInit {
  account: GlAccountModel;

  accountDetails: GlJournalEntryModel[];

  today = new Date();
  fromDate = new Date();

  loading: boolean;
  searching: boolean;
  searchForm: FormGroup;

  printTemplates: any[];

  private documentDialogRef: MatDialogRef<any>;

  constructor(private dialogRef: MatDialogRef<GlAccountDetailsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private glJournalService: GlJournalService, private dialog: MatDialog, private snackBar: MatSnackBar, private router: Router,
              private fb: UntypedFormBuilder) { }

  ngOnInit(): void {
    this.loading = true;
    this.account = this.modalData.account;
    this.fromDate.setMonth(this.today.getMonth() - 1);
    this.searchForm = this.fb.group({
      fromdate: [Math.floor(this.fromDate.getTime() / 1000)],
      todate: [Math.floor(this.today.getTime() / 1000)]
    });
    this.fetchDependencies().toPromise().catch((res: any) => {
      this.snackBar.open(res.error.message, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  close(): void {
    this.dialogRef.close();
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.glJournalService.getGlJournalDetails(this.account, {from: Math.floor((this.fromDate.getTime()) / 1000).toString(), to: Math.floor((this.today.getTime()) / 1000).toString()}).pipe(tap((details) => this.accountDetails = details)),
      // this.glJournalService.getGlJournalSettings().pipe(tap((settings: any) => this.printTemplates = [])) // TODO Replace with actual printTemplates when API updated
    ];
    return forkJoin(listOfDependencies);
  }

  openDocumentDetailsModal(document) {
    this.documentDialogRef = this.dialog.open(DocumentDetailsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: ['dialog-size-small', 'full-width-content'],
      data: { document }
    });
  }

  onUpdateSearchDates(fromDate, toDate) {
    this.searching = true;
    this.glJournalService.getGlJournalDetails(this.account, {from: Math.floor((new Date(fromDate).getTime()) / 1000).toString(), to: Math.floor((new Date(toDate).getTime()) / 1000).toString()}).toPromise().then((details) => {
      this.accountDetails = details;
      this.searching = false;
    });
  }

  mapDatePickerValue(timestamp: number) {
    if (!timestamp) { return; }
    return new Date(timestamp * 1000);
  }

  goToPrintPreview() {
    const url = this.router.createUrlTree(
      ['/', 'print', 'preview'],
      {
        queryParams: {
          resource: 'reports',
          identifier: 'gl-journal',
          startdate: this.searchForm.get('fromdate').value,
          enddate: this.searchForm.get('todate').value,
          account: this.account._id
        }
      }
    );
    window.open(url.toString(), '_blank');
  }
}
