import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { forkJoin, merge, Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';

import { BillModel } from '../../models/bill.model';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { PaymentTermsService } from '../../../customers/services';
import { ItemsService } from '../../../inventory/services';
import { PaymentTermModel } from '../../../customers/models';
import { ItemLocationModel } from '../../../inventory/models';
import { LayoutService } from '../../../../layout/layout.service';
import { BillsService } from '../../services/bills.service';
import { BillsFormsService } from '../../forms/bills-forms.service';
import { GlAccountModel } from '../../../gl/models/gl-account.model';
import { GlAccountsService } from '../../../gl/services/gl-accounts.service';

@Component({
  selector: 'app-bill-create',
  templateUrl: './bill-create.component.html'
})
export class PageBillCreateComponent implements OnInit, OnDestroy {

  loading: boolean;
  saving: boolean;

  paymentTerms: PaymentTermModel[];
  itemsLocation: ItemLocationModel[];
  glAccounts: GlAccountModel[];

  formBasicInfo: FormGroupTyped<Partial<BillModel>>;
  formDistribution: FormGroupTyped<Partial<BillModel>>;
  formVendor: FormGroupTyped<Partial<BillModel>>;

  formsChanged: boolean;
  formsChangeSub: Subscription;

  constructor(private dialog: MatDialog, private router: Router, private paymentTermsService: PaymentTermsService, private billsService: BillsService,
              private itemsLocationService: ItemsService, private billsFormsService: BillsFormsService, private glaService: GlAccountsService,
              private snackBar: MatSnackBar, private layoutService: LayoutService, private changeDetectorRef: ChangeDetectorRef) {}

  ngOnInit() {
    this.loading = true;

    this.layoutService.setPageDetails({pageTitle: 'New Bill'});

    this.formBasicInfo = this.billsFormsService.getBasicInfoForm();
    this.formDistribution = this.billsFormsService.getDistributionForm();
    const distributionControl = this.billsFormsService.getNewDistributionForm();
    (this.formDistribution.get('distribution') as FormArray).push(distributionControl);
    this.formVendor = this.billsFormsService.getVendorForm();
    this.changeDetectorRef.detectChanges();

    this.formsChangeSub = merge(
      this.formBasicInfo.valueChanges,
      this.formDistribution.valueChanges,
      this.formVendor.valueChanges
    ).subscribe(() => {
      this.formsChanged = true;
    });

    this.fetchFormsRequiredData().then(() => this.loading = false);
  }

  ngOnDestroy() {
    this.formsChangeSub.unsubscribe();
  }

  fetchFormsRequiredData() {
    return forkJoin([
      this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms) => this.paymentTerms = paymentTerms)),
      this.glaService.getGlAccounts().pipe(tap((glAccounts) => this.glAccounts = glAccounts)),
      this.itemsLocationService.getItemsLocations().pipe(tap((itemsLocation) => this.itemsLocation = itemsLocation))
    ]).toPromise().catch((res: any) => {
      const snackBarRef = this.snackBar.open(res.error?.message || 'There was an error', 'Retry', {panelClass: ['bg-accent-600', 'text-white']});
      snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
    });
  }

  cancelBillCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
          data: {
            header: 'Are you sure you want to cancel?',
            content: 'Press <b> Yes </b> to cancel bill create.',
            panelClass: 'dialog-size-small',
            buttons: [
              {text: 'No', cssClass: 'bg-primary-100', role: 'cancel'},
              {
                text: 'Yes', color: 'accent', handler: () => {
                  this.router.navigate(['payables/bills/list']);
                }
              }
            ]
          }
        }
      );
    } else {
      this.router.navigate(['payables/bills/list']);
    }
  }

  handleSave() {
    (this.formDistribution.get('distribution') as FormArray).controls.forEach((ctrl) => {
      if ((ctrl.get('amount').value as number) <= 0) {
        ctrl.get('amount').setErrors({invalidDistributionAmount: true});
      }
    });
    if (this.formDistribution.invalid) {
      this.formDistribution.markAllAsTouched();
      return;
    }

    this.saving = true;

    const bill = new BillModel()
      .hydrate(this.formVendor.value)
      .hydrate(this.formBasicInfo.value)
      .hydrate(this.formDistribution.value);

    this.billsService.create(bill).toPromise().then((newBill: BillModel) => {
      setTimeout(() => {
        this.router.navigate([`payables/bills/${newBill._id}/info`], {}).then(() => this.saving = false);
      });
    }).catch(() => {
      this.snackBar.open('Cannot create bill at this time', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-error']
      });
    });
  }
}
