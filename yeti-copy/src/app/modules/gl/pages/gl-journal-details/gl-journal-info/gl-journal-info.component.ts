import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { GlJournalEntryModel } from '../../../models/gl-journal-entry.model';
import { AuthService } from '../../../../../core/services';
import { CountriesService } from '../../../../../shared/services';
import { GlJournalDetailsService } from '../gl-journal-details.service';
import { GlJournalService } from '../../../services/gl-journal.service';
import { ConfirmActionComponent } from '../../../../../shared/components/confirm-action/confirm-action.component';

@Component({
  selector: 'app-gl-journal-info',
  templateUrl: './gl-journal-info.component.html',
  styleUrls: ['./gl-journal-info.component.scss']
})
export class GlJournalInfoComponent implements OnInit, OnDestroy {

  loading: boolean;
  requesting: boolean;
  entry: GlJournalEntryModel;
  entryDetailsSubscription: Subscription;
  printTemplates: any[];

  private dialogRef: MatDialogRef<any>;
  constructor(private router: Router, public authService: AuthService, public countriesService: CountriesService,
              private pageService: GlJournalDetailsService, private glJournalService: GlJournalService, private dialog: MatDialog) { }

  ngOnInit() {
    this.loading = true;
    this.entryDetailsSubscription = this.pageService.entryDetails.subscribe((entry: GlJournalEntryModel) => {
      if (entry) {
        this.entry = entry;
        this.loading = false;
      }
    });
  }

  ngOnDestroy() {
    this.entryDetailsSubscription.unsubscribe();
  }

  deleteEntry() {
    this.dialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Delete GL Entry',
        pattern: 'delete',
        patternLabel: 'Type "delete" to delete this GL entry'
      },
      disableClose: true
    });
    this.dialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.requesting = true;
        this.glJournalService.cancel(this.entry).toPromise().then((entry) => {
          this.pageService.entryDetails.next(entry);
        });
      }
    });
  }

  postEntry() {
    this.dialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Post GL Entry',
        pattern: 'post',
        patternLabel: 'Type "post" to post this GL entry'
      },
      disableClose: true
    });
    this.dialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.requesting = true;
        this.glJournalService.post(this.entry).toPromise().then((entry) => {
          this.pageService.entryDetails.next(entry);
        });
      }
    });
  }

  revertEntry() {
    this.dialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Revert GL Entry',
        pattern: 'revert',
        patternLabel: 'Type "revert" to revert this GL entry'
      },
      disableClose: true
    });
    this.dialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.requesting = true;
        this.glJournalService.cancel(this.entry).toPromise().then((entry) => {
          this.pageService.entryDetails.next(entry);
        });
      }
    });
  }

}
