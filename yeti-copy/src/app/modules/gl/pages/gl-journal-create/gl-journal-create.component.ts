import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, merge, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

import { GlJournalEntryModel } from '../../models/gl-journal-entry.model';
import { LayoutService } from '../../../../layout/layout.service';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { GlJournalService } from '../../services/gl-journal.service';
import { GlAccountModel } from '../../models/gl-account.model';
import { GlJournalFormsService } from '../../forms/gl-journal-forms.service';
import { GlAccountsService } from '../../services/gl-accounts.service';

@Component({
  selector: 'app-gl-journal-create',
  templateUrl: './gl-journal-create.component.html'
})
export class GlJournalCreateComponent implements OnInit, OnDestroy {

  loading: boolean;
  saving: boolean;
  formBasicInfo: FormGroupTyped<Partial<GlJournalEntryModel>>;

  // Dependencies
  sourceDocs: any[];
  accounts: GlAccountModel[];
  formChanged: boolean;
  formChangeSub: Subscription;
  constructor(private dialog: MatDialog, private layoutService: LayoutService, private router: Router, private glJournalService: GlJournalService,
              private snackBar: MatSnackBar, private formsService: GlJournalFormsService, private glAccountsService: GlAccountsService) { }

  ngOnInit() {
    this.loading = true;
    this.layoutService.setPageDetails({
      pageTitle: 'New GL Journal Entry'
    });

    this.formBasicInfo = this.formsService.getBasicInfoForm();

    this.formChangeSub = merge(
      this.formBasicInfo.valueChanges,
    ).subscribe(() => {
      this.formChanged = true;
    });

    this.fetchFormsRequiredData().then(() => {
      this.loading = false;
    });
  }

  ngOnDestroy() {
    this.formChangeSub.unsubscribe();
  }

  fetchFormsRequiredData() {
    this.loading = true;

    return forkJoin([
      this.glAccountsService.getGlAccounts().pipe(tap((accounts) => this.accounts = accounts)),
      this.glJournalService.getGlSourceDocs().pipe(tap((sourceDocs) => this.sourceDocs = sourceDocs))
    ]).toPromise()
      .then(() => this.loading = false)
      .catch((res) => {
        this.saving = false;
        const snackbarRef = this.snackBar.open(res.error?.message, 'Retry', { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        snackbarRef.onAction().toPromise().then(() => {
          this.fetchFormsRequiredData();
        });
      });
  }

  cancelJournalEntryCreate(): void {
    if (this.formChanged) {
      this.dialog.open(DialogComponent, {
          panelClass: 'dialog-size-auto',
          data: {
            content: '<span class="fs-18">Are you sure you want to cancel?</span>',
            panelClass: 'dialog-size-small',
            buttons: [
              { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
              { text: 'Yes', color: 'accent', handler: () => { this.router.navigate(['gl/journal']); } }
            ]
          }
        }
      );
    } else {
      this.router.navigate(['gl/journal']);
    }
  }

  createJournalEntry() {
    if (this.formBasicInfo.invalid) {
      this.formBasicInfo.markAllAsTouched();
      return;
    }
    this.saving = true;
    const entry = new GlJournalEntryModel().hydrate(this.formBasicInfo.value);
    entry.details.forEach((detail) => {
      if (detail.type === 'CREDIT') {
        detail.amount = -detail.amount;
      }
      delete detail.type;
    });

    this.glJournalService.create(entry).toPromise().then((newEntry) => {
      setTimeout(() => {
        this.router.navigate([`gl/journal`], {}).then(() => {
          this.saving = false;
        });
      });
    }).catch((res) => {
      this.saving = false;
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    });
  }

}
