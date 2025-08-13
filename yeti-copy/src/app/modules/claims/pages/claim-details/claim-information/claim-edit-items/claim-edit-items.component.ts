import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';
import { forkJoin, switchMap } from 'rxjs';

import { ClaimModel } from 'src/app/modules/claims/models/claim.model';
import { ClaimFormsService } from 'src/app/modules/claims/forms/claims-forms.service';
import { ClaimsService } from 'src/app/modules/claims/services/claim.service';
import { ClaimRequests, SettingsModel } from 'src/app/modules/claims/models/settings.model';
import { LineItemModel } from 'src/app/modules/sales/models';
import { ReceivablesService } from 'src/app/modules/receivables/services';
import { InvoiceModel } from 'src/app/modules/receivables/models';
import { UntypedFormArray } from '@angular/forms';

interface ModalData {
  claim: ClaimModel | string;
}

@Component({
  selector: 'app-claim-edit-items',
  templateUrl: './claim-edit-items.component.html'
})
export class ClaimEditItemsComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  claim: ClaimModel;
  requestActions: ClaimRequests;
  invoiceItems: LineItemModel[] = [];

  formItems: FormGroupTyped<Partial<ClaimModel>>;

  constructor(private dialogRef: MatDialogRef<ClaimEditItemsComponent>, private claimFormsService: ClaimFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private claimsService: ClaimsService, private snackBar: MatSnackBar, private invoicesService: ReceivablesService) { }

  ngOnInit() {
    this.loading = true;
    this.formItems = this.claimFormsService.getItemsForm();

    const claimId = this.modalData.claim instanceof ClaimModel ? this.modalData.claim._id : this.modalData.claim;

    forkJoin([
      this.claimsService.getClaim(claimId, { lock: 'true' }).pipe(tap((claim: ClaimModel) => this.claim = claim)),
      this.claimsService.getClaimSettings().pipe(tap((settings: SettingsModel) => this.requestActions = settings.request))
    ]).pipe(
      switchMap(() => this.invoicesService.getInvoice(this.claim.linked.invoice.id).pipe(tap((invoice: InvoiceModel) => this.invoiceItems = invoice.items))),
    ).toPromise().then(() => {
      this.claim.items.forEach(claimItem => {
        if (claimItem.qtyclaim > 0) {
          const invoiceItem = this.invoiceItems.find(el => el.lineno === claimItem.lineno);
          const itemForm = this.claimFormsService.getNewItemForm(invoiceItem);
          itemForm.patchValue(claimItem);
          (this.formItems.get('items') as UntypedFormArray).push(itemForm);
        }
      });
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.formItems.invalid) {
      this.formItems.markAllAsTouched();
      return;
    }
    this.loading = true;

    this.claim.hydrate(this.formItems.value);

    this.claimsService.update(this.claim).toPromise().then((updatedClaim: ClaimModel) => {
      this.dialogRef.close(updatedClaim);
      this.snackBar.open('Claim was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Claim could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.claimsService.getClaim(this.claim._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
