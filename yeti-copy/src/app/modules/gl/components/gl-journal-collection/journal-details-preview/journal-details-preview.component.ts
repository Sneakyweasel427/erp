import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { GlJournalEntryModel } from '../../../models/gl-journal-entry.model';
import { GlJournalService } from '../../../services/gl-journal.service';
import { ConfirmActionComponent } from '../../../../../shared/components/confirm-action/confirm-action.component';

interface ModalData {
  journalEntry: GlJournalEntryModel;
}
@Component({
  selector: 'app-journal-details-preview',
  templateUrl: './journal-details-preview.component.html'
})
export class GlJournalDetailsPreviewComponent implements OnInit {
  journalEntry: GlJournalEntryModel;

  loading: boolean;
  requesting: boolean;

  private documentDialogRef: MatDialogRef<any>;

  constructor(@Inject(MAT_DIALOG_DATA) public modalData: ModalData, private glJournalService: GlJournalService,
              private dialog: MatDialog, private dialogRef: MatDialogRef<GlJournalDetailsPreviewComponent>, private router: Router) { }

  ngOnInit(): void {
    this.journalEntry = this.modalData.journalEntry;
  }

  close(): void {
    this.dialogRef.close();
  }

  deleteEntry() {
    this.documentDialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Delete GL Entry',
        pattern: 'delete',
        patternLabel: 'Type "delete" to delete this GL entry'
      },
      disableClose: true
    });
    this.documentDialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.requesting = true;
        this.glJournalService.cancel(this.journalEntry).toPromise().then((res) => {
          this.requesting = false;
          this.dialogRef.close(res);
        });
      }
    });
  }

  postEntry() {
    this.documentDialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Post GL Entry',
        pattern: 'post',
        patternLabel: 'Type "post" to post this GL entry'
      },
      disableClose: true
    });
    this.documentDialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.requesting = true;
        this.glJournalService.post(this.journalEntry).toPromise().then((res) => {
          this.requesting = false;
          this.dialogRef.close(res);
        });
      }
    });
  }

  revertEntry() {
    this.documentDialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Revert GL Entry',
        pattern: 'revert',
        patternLabel: 'Type "revert" to revert this GL entry'
      },
      disableClose: true
    });
    this.documentDialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.requesting = true;
        this.glJournalService.cancel(this.journalEntry).toPromise().then((res) => {
          this.requesting = false;
          this.dialogRef.close(res);
        });
      }
    });
  }

  goToDetails(event) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/gl/journal/' + this.journalEntry._id, '_blank');
      } else {
        this.router.navigate(['gl', 'journal', this.journalEntry._id], {});
      }
    }
  }

}
