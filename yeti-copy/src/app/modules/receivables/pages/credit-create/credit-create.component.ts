import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, lastValueFrom, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

import { OrdersService } from '../../../sales/services';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { ItemLocationModel } from '../../../inventory/models';
import { ItemsService } from '../../../inventory/services';
import { CreditItemModel, CreditMiscModel } from '../../models/credit.model';
import { GlAccountModel } from 'src/app/modules/gl/models/gl-account.model';
import { GlAccountsService } from '../../../gl/services/gl-accounts.service';
import { CreditModel, InvoiceModel } from '../../models';
import { CustomerModel, SaleRepModel } from '../../../customers/models';
import { CreditsService } from '../../services';
import { CreditsFormsService } from '../../forms/credits-forms.service';
import { SalesRepsService } from '../../../customers/services';
import { LayoutService } from '../../../../layout/layout.service';

@Component({
  selector: 'app-credit-create',
  templateUrl: './credit-create.component.html',
  styleUrls: ['./credit-create.component.scss']
})
export class CreditCreateComponent implements OnInit, OnDestroy {
  
  loading: boolean;
  saving: boolean;
  
  glAccounts: GlAccountModel[];
  saleReps: SaleRepModel[];
  saleRepsCommissionType: string;
  itemLocations: ItemLocationModel[];
  
  formBasicInfo: FormGroupTyped<Partial<CreditModel>>;
  formItems: FormGroupTyped<Partial<CreditModel>>;
  formDistribution: FormGroupTyped<Partial<CreditModel>>;
  formOptions: FormGroupTyped<Partial<CreditModel>>;
  formSalesReps: FormGroupTyped<Partial<CreditModel>>;

  formsChanged: boolean;
  formsChangeSub: Subscription;

  private customer: CustomerModel | never;
  private invoice: InvoiceModel | never;

  constructor(private dialog: MatDialog, private router: Router, private creditsService: CreditsService, private formsService: CreditsFormsService,
              private snackBar: MatSnackBar, private layoutService: LayoutService, private glaService: GlAccountsService, private itemsService: ItemsService,
              private salesRepsService: SalesRepsService, private ordersService: OrdersService) {}
  
  ngOnInit() {
    this.loading = true;
    this.layoutService.setPageDetails({pageTitle: 'New AR Credit'});

    this.formBasicInfo = this.formsService.getBasicInfoForm();
    this.formItems = this.formsService.getItemsForm();
    this.formDistribution = this.formsService.getDistributionForm();
    this.formSalesReps = this.formsService.getSalesRepsForm();
    this.formOptions = this.formsService.getOptionsForm();

    this.formsChangeSub = this.formBasicInfo.valueChanges.subscribe(() => {
      this.formsChanged = true;
    });

    this.fetchFormsRequiredData().then(() => {
      this.formSalesReps = this.formsService.getSalesRepsForm(this.saleRepsCommissionType);
      this.loading = false;
    });
  }

  ngOnDestroy() {
    this.formsChangeSub.unsubscribe();
  }

  fetchFormsRequiredData() {
    return forkJoin([
      this.glaService.getGlAccounts().pipe(tap((glAccounts: GlAccountModel[]) => this.glAccounts = glAccounts)),
      this.salesRepsService.getSalesReps().pipe((tap((saleReps: SaleRepModel[]) => this.saleReps = saleReps))),
      this.itemsService.getItemsLocations().pipe(tap((itemLocations: ItemLocationModel[]) => this.itemLocations = itemLocations)),
      this.ordersService.getOrderSettings().pipe(tap((orderSettings: any) => this.saleRepsCommissionType = orderSettings.saleRepsCommissionType)),
    ]).toPromise().catch((res: any) => {
      const snackBarRef = this.snackBar.open(res.error?.message || 'There was an error', 'Retry', {panelClass: ['bg-accent-600', 'text-white']});
      snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
    });
  }

  onCustomerSelect(customer: CustomerModel) {
    this.customer = customer;

    // clear forms
    (this.formSalesReps.get('salesreps.reps') as FormArray).clear();
    this.formSalesReps.get('salesreps.commission').reset(0);

    if (customer) {
      // update forms with new values
      customer.salereps.reps.forEach((rep) => {
        const newSaleRepForm = this.formsService.getNewSalesRepForm();
        newSaleRepForm.patchValue(rep);
        (this.formSalesReps.get('salesreps.reps') as FormArray).push(newSaleRepForm);
      });
      this.formSalesReps.get('salesreps.commission').setValue(customer.salereps.commission);
    }
  }

  onInvoiceSelect(invoice: InvoiceModel) {
    this.invoice = invoice;

    // clear forms
    (this.formSalesReps.get('salesreps.reps') as FormArray).clear();
    this.formSalesReps.get('salesreps.commission').reset(0);
    (this.formItems.get('items') as FormArray).clear();
    (this.formItems.get('misc') as FormArray).clear();
    this.formItems.get('discper').reset(0);
    this.formItems.get('taxamt').reset(0);

    if (invoice) {
      // update forms with new values
      invoice.items.forEach((item) => {
        if (item.qtyshipped) {
          const newItemForm = this.formsService.getNewItemForm(new CreditItemModel().hydrate(item));
          newItemForm.disable();
          (this.formItems.get('items') as FormArray).push(newItemForm);
        }
      });
      invoice.misc.forEach((misc) => {
        const newMiscForm = this.formsService.getMiscForm(new CreditMiscModel().hydrate({
          lineno: misc.lineno,
          miscno: misc.miscno,
          description: misc.description,
          extprice: misc.extprice,
          topay: misc.extprice,
          chargeonce: misc.chargeonce,
          type: 'fixed',
          value: misc.extprice
        }));
        (this.formItems.get('misc') as FormArray).push(newMiscForm);
      });
      invoice.salesreps.reps.forEach((rep) => {
        const newSaleRepForm = this.formsService.getNewSalesRepForm();
        newSaleRepForm.patchValue(rep);
        (this.formSalesReps.get('salesreps.reps') as FormArray).push(newSaleRepForm);
      });
      this.formItems.get('discper').setValue(invoice.discper);
      this.formItems.get('taxamt').setValue(invoice.taxamt);
      this.formSalesReps.get('salesreps.commission').setValue(invoice.salesreps.commission);
    } else if (this.customer) {
      // set back salesreps from customers if available
      this.customer.salereps.reps.forEach((rep) => {
        const newSaleRepForm = this.formsService.getNewSalesRepForm();
        newSaleRepForm.patchValue(rep);
        (this.formSalesReps.get('salesreps.reps') as FormArray).push(newSaleRepForm);
      });
      this.formSalesReps.get('salesreps.commission').setValue(this.customer.salereps.commission);
    }
  }

  onSourceChange(value) {
    (this.formDistribution.get('distribution') as FormArray).clear();
  }

  cancelCreditCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
          data: {
            header: 'Are you sure you want to cancel?',
            content: 'Press <b> Yes </b> to cancel credit create.',
            panelClass: 'dialog-size-small',
            buttons: [
              {text: 'No', cssClass: 'bg-primary-100', role: 'cancel'},
              {
                text: 'Yes', color: 'accent', handler: () => {
                  this.router.navigate(['receivables/credits/list']);
                }
              }
            ]
          }
        }
      );
    } else {
      this.router.navigate(['receivables/credits/list']);
    }
  }

  handleSave() {
    if (this.formBasicInfo.invalid) {
      this.formBasicInfo.markAllAsTouched();
      return;
    }

    this.saving = true;

    const credit = new CreditModel().hydrate(this.formBasicInfo.value)
                                    .hydrate(this.formOptions.value)
                                    .hydrate(this.formSalesReps.value);

    if (this.formBasicInfo.get('source').value === 'OE') {
      credit.hydrate(this.formItems.value );
      if (!credit.items) {
        credit.items = [];
      }
    } else if (this.formBasicInfo.get('source').value === 'AR') {
      credit.hydrate(this.formDistribution.value);
    }

    lastValueFrom(this.creditsService.create(credit, {send_email: !!this.formBasicInfo.get('sendemail').value})).then((newCredit) => {
      setTimeout(() => {
        this.router.navigate([`receivables/credits/${newCredit._id}`], {});
      });
    }).catch(() => {
      this.snackBar.open('Cannot create the credit at this time', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    }).finally(() => this.saving = false);
  }

}
