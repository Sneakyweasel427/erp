import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { forkJoin, merge, Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';

import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { LayoutService } from '../../../../layout/layout.service';
import { CreditApService } from '../../services/creditsap.service';
import { CreditsApFormsService } from '../../forms/creditsap-forms.service';
import { CreditApModel } from '../../models/creditsap.model';
import { ItemLocationModel } from '../../../inventory/models';
import { ItemsService } from '../../../inventory/services';
import { BillModel } from '../../models/bill.model';
import { GlAccountModel } from '../../../gl/models/gl-account.model';
import { GlAccountsService } from '../../../gl/services/gl-accounts.service';

@Component({
  selector: 'app-creditap-create',
  templateUrl: './creditap-create.component.html'
})
export class PageCreditApCreateComponent implements OnInit, OnDestroy {

  loading: boolean;
  saving: boolean;

  // Dependencies
  itemsLocation: ItemLocationModel[];
  glAccounts: GlAccountModel[];

  formBasicInfo: FormGroupTyped<Partial<CreditApModel>>;
  formDistribution: FormGroupTyped<Partial<CreditApModel>>;
  formVendor: FormGroupTyped<Partial<CreditApModel>>;

  formsChanged: boolean;
  formsChangeSub: Subscription;

  selectedBill: BillModel;

  constructor(private dialog: MatDialog, private router: Router, private creditsService: CreditApService, private formsService: CreditsApFormsService,
              private snackBar: MatSnackBar, private layoutService: LayoutService, private itemsLocationService: ItemsService, private glaService: GlAccountsService) {}

  ngOnInit() {
    this.loading = true;
    this.layoutService.setPageDetails({pageTitle: 'New AP Credit'});

    this.formBasicInfo = this.formsService.getBasicInfoForm();
    this.formVendor = this.formsService.getVendorForm();
    this.formVendor.get('billno').disable();
    this.formDistribution = this.formsService.getDistributionForm();
    const control = this.formsService.getNewDistributionForm();
    (this.formDistribution.get('distribution') as FormArray).push(control);

    this.formsChangeSub = merge(
      this.formVendor.valueChanges,
      this.formBasicInfo.valueChanges,
      this.formDistribution.valueChanges
    ).subscribe(() => {
      this.formsChanged = true;
    });

    this.fetchFormsRequiredData().then(() => {
      this.loading = false;
    });
  }

  ngOnDestroy() {
    this.formsChangeSub.unsubscribe();
  }

  fetchFormsRequiredData() {
    return forkJoin([
      this.itemsLocationService.getItemsLocations().pipe(tap((itemsLocation) => this.itemsLocation = itemsLocation)),
      this.glaService.getGlAccounts().pipe(tap((glAccounts) => this.glAccounts = glAccounts))
    ]).toPromise().catch((res: any) => {
      const snackBarRef = this.snackBar.open(res.error?.message || 'There was an error', 'Retry', {panelClass: ['bg-accent-600', 'text-white']});
      snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
    });
  }

  onVendorSelect(vendor) {
    if (vendor) {
      this.formVendor.get('billno').enable();
    } else {
      this.formVendor.get('billno').disable();
    }
    this.formVendor.get('billno').setValue('');
  }

  cancelCreditCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
          data: {
            header: 'Are you sure you want to cancel?',
            content: 'Press <b> Yes </b> to cancel credit ap create.',
            panelClass: 'dialog-size-small',
            buttons: [
              {text: 'No', cssClass: 'bg-primary-100', role: 'cancel'},
              {
                text: 'Yes', color: 'accent', handler: () => {
                  this.router.navigate(['payables/creditsap']);
                }
              }
            ]
          }
        }
      );
    } else {
      this.router.navigate(['payables/creditsap']);
    }
  }

  handleSave() {
    if (this.formDistribution.invalid) {
      this.formDistribution.markAllAsTouched();
      return;
    }
    this.saving = true;

    const credit = new CreditApModel()
      .hydrate(this.formVendor.value)
      .hydrate(this.formBasicInfo.value)
      .hydrate(this.formDistribution.value);

    this.creditsService.create(credit).toPromise().then((newCredit) => {
      setTimeout(() => {
        this.router.navigate([`payables/creditsap/${newCredit._id}`], {}).then(() => {
        });
      });
    }).catch((res: any) => {
      this.saving = false;
      this.snackBar.open(res.error.message || 'There was an error', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    });
  }
}
