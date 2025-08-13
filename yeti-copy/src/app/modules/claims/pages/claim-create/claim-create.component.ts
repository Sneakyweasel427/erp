import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, forkJoin, map, merge, of, Subscription, tap } from 'rxjs';

import { LayoutService } from '../../../../layout/layout.service';
import { ClaimModel } from '../../models/claim.model';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { ClaimFormsService } from '../../forms/claims-forms.service';
import { ClaimsService } from '../../services/claim.service';
import { ClaimRequests, SettingsModel } from '../../models/settings.model';
import { InvoiceModel } from 'src/app/modules/receivables/models';
import { LineItemModel } from 'src/app/modules/sales/models';
import { ReceivablesService } from 'src/app/modules/receivables/services';

@Component({
  selector: 'app-claim-create',
  templateUrl: './claim-create.component.html'
})
export class PageClaimCreateComponent implements OnInit, OnDestroy {

  loading: boolean;
  saving: boolean;
  searching: boolean;

  claimTypes: SettingsModel['types'];
  requestActions: ClaimRequests;
  invoiceItems: LineItemModel[];
  invoiceSearchResults: InvoiceModel[];
  invoiceSearchDialog: MatDialogRef<DialogComponent>;

  formBasicInfo: FormGroupTyped<Partial<ClaimModel>>;
  formItems: FormGroupTyped<Partial<ClaimModel>>;
  formsChanged: boolean;
  formsChangeSub: Subscription;

  constructor(private layoutService: LayoutService, private router: Router, public dialog: MatDialog, private claimFormsService: ClaimFormsService,
              private claimsService: ClaimsService, private snackBar: MatSnackBar, private invoicesService: ReceivablesService) { }

  ngOnInit() {
    this.loading = true;

    this.layoutService.setPageDetails({
      pageTitle: 'New Claim'
    });

    this.formBasicInfo = this.claimFormsService.getBasicInfoForm();
    this.formItems = this.claimFormsService.getItemsForm();

     // Chech for changes
    this.formsChangeSub = merge(
      this.formBasicInfo.valueChanges,
      this.formItems.valueChanges
    ).subscribe(() => {
      this.formsChanged = true;
    });

    // add async validator for invoice id
    this.formBasicInfo.get('linked.invoice.id').addAsyncValidators((control: AbstractControl) => {
      return this.invoicesService.getInvoice(control.value).pipe(
        map(invoice => {
          if (invoice instanceof InvoiceModel) {
            this.invoiceItems = invoice.items;
            return null;
          } else {
            this.invoiceItems = [];
            return { invalidInvoice: true };
          }
        }),
        catchError(() => {
          this.invoiceItems = [];
          return of({ invalidInvoice: true });
        })
      );
    });

    this.fetchFormsRequiredData().then(() => { this.loading = false; });
  }

  ngOnDestroy() {
    this.formsChangeSub.unsubscribe();
  }

  fetchFormsRequiredData() {
    return forkJoin([
      this.claimsService.getClaimSettings().pipe((tap((claimSettings) => {
        this.claimTypes = claimSettings.types;
        this.requestActions = claimSettings.request;
      })))
    ]).toPromise().catch((res: any) => {
      const snackBarRef = this.snackBar.open(res.error?.message || 'There was an error', 'Retry', { panelClass: ['bg-accent-600', 'text-white'] });
      snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
    });
  }

  cancelCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
        panelClass: 'dialog-size-auto',
        data: {
          content: '<span class="fs-18">Are you sure you want to cancel?</span>',
          panelClass: 'dialog-size-small',
          buttons: [
            { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
            { text: 'Yes', color: 'accent', handler: () => { this.router.navigate(['claims/list']); } }
          ]
        }
      }
      );
    } else {
      this.router.navigate(['claims/list']);
    }
  }

  handleSave() {
    if (this.formItems.invalid) { this.formItems.markAllAsTouched(); return; }

    this.saving = true;

    const claim = new ClaimModel()
      .hydrate(this.formBasicInfo.value)
      .hydrate(this.formItems.value);

    this.claimsService.create(claim).toPromise().then((newClaim: ClaimModel) => {
      setTimeout(() => {
        this.router.navigate([`claims/${newClaim._id}`], {}).then(() => {
          this.saving = false;
        });
      });
    }).catch((res: any) => {
      this.saving = false;
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    });
  }

  searchForInvoice(templateRef, searchValue: string) {
    this.searching = true;
    this.formBasicInfo.get('linked.invoice.id').disable();

    this.invoicesService.getCollectionHandler().search(searchValue).then((invoices: InvoiceModel[]) => {
      if (invoices.length === 1) {
        this.selectInvoice(invoices[0]);
      } else {
        this.invoiceSearchDialog =  this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Select Invoice',
            content: templateRef
          }
        });
        this.invoiceSearchResults = invoices;
        this.invoiceSearchDialog.afterClosed().toPromise().then(() => this.invoiceSearchResults = null);
      }
    }).catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, { panelClass: ['bg-accent-600', 'text-white'], duration: 6000 });
    }).finally(() => {
      this.searching = false;
      this.formBasicInfo.get('linked.invoice.id').enable();
    });
  }

  selectInvoice(invoice: InvoiceModel) {
    this.formBasicInfo.get('linked.invoice.id').setValue(invoice._id);

    if (this.invoiceSearchDialog) {
      this.invoiceSearchDialog.close();
    }
  }
}
