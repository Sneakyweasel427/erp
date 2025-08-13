import { Component, OnDestroy, OnInit} from '@angular/core';
import {forkJoin, merge, of, Subscription} from 'rxjs';
import {tap} from 'rxjs/operators';
import {Country} from '../../../../shared/interfaces';
import {PaymentMethodModel, ReceiptModel} from '../../models';
import {MatDialog} from '@angular/material/dialog';
import {ActivatedRoute, Router} from '@angular/router';
import {ReceiptsService} from '../../services';
import {ReceiptsFormsService} from '../../forms/receipts-forms.service';
import {MatSnackBar} from '@angular/material/snack-bar';
import {LayoutService} from '../../../../layout/layout.service';
import {CountriesService} from '../../../../shared/services';
import {PaymentMethodsService} from '../../services/payment-methods.service';
import {CustomerModel} from '../../../customers/models';
import {DialogComponent} from '../../../../shared/components/dialog/dialog.component';
import {BankModel} from '../../../banking/models/bank.model';
import {GlAccountModel} from '../../../gl/models/gl-account.model';
import {BanksService} from '../../../banking/services/banks.service';
import {GlAccountsService} from '../../../gl/services/gl-accounts.service';
import {CustomersService} from '../../../customers/services';
import {OrderModel} from '../../../sales/models';
import {OrdersService} from '../../../sales/services';

@Component({
  selector: 'app-receipt-create',
  templateUrl: './receipt-create.component.html',
  styleUrls: ['./receipt-create.component.scss']
})
export class ReceiptCreateComponent implements OnInit, OnDestroy {

  loading: boolean;
  saving: boolean;
  formsChanged: boolean;
  formsChangeSub: Subscription;

  receipt: ReceiptModel;
  paymentMethods: PaymentMethodModel[];
  banks: BankModel[];
  glAccounts: GlAccountModel[];
  miscExpenseAccount: GlAccountModel;
  countries: Country[];
  customer: CustomerModel;
  // amount: number;

  formDetails: FormGroupTyped<Partial<ReceiptModel>>;
  formBasicInfo: FormGroupTyped<Partial<ReceiptModel>>;
  formCustomer: FormGroupTyped<Partial<ReceiptModel>>;

  defaultCustomer: CustomerModel;
  defaultOrder: OrderModel;

  constructor(private dialog: MatDialog, private router: Router, private receiptsService: ReceiptsService, private formsService: ReceiptsFormsService,
              private snackBar: MatSnackBar, private layoutService: LayoutService, private banksService: BanksService,
              private paymentMethodsService: PaymentMethodsService, private glaService: GlAccountsService, private countriesService: CountriesService,
              private route: ActivatedRoute, private customersService: CustomersService, private ordersService: OrdersService) {}

  ngOnInit() {
    this.loading = true;

    this.layoutService.setPageDetails({pageTitle: 'New AR Receipt'});

    this.formCustomer = this.formsService.getCustomerForm();
    this.formBasicInfo = this.formsService.getBasicInfoForm();
    this.formDetails = this.formsService.getDetailsForm();

    this.formsChangeSub = merge(
      this.formCustomer.valueChanges,
      this.formBasicInfo.valueChanges,
      this.formDetails.valueChanges
    ).subscribe(() => {
      this.formsChanged = true;
    });

    this.fetchFormsRequiredData().then(() => this.loading = false);
  }

  ngOnDestroy() {
    this.formsChangeSub.unsubscribe();
  }

  fetchFormsRequiredData() {
    return this.fetchDependencies().toPromise().then(() => {
      if (this.defaultCustomer) {
        this.formCustomer.get('customer').setValue(this.defaultCustomer._id);
        this.formCustomer.get('custname').setValue(this.defaultCustomer.custname);
        this.setCustomer(this.defaultCustomer);
      }
      if (this.defaultOrder) {
        this.formBasicInfo.get('type').setValue('PAYMENT');
        this.setOrder(this.defaultOrder);
      }
    }).catch((res: any) => {
      const snackBarRef = this.snackBar.open(res.error?.message || 'There was an error', 'Retry', {panelClass: ['bg-accent-600', 'text-white']});
      snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.banksService.getBanks().pipe(tap((banks: BankModel[]) => this.banks = banks)),
      this.glaService.getGlAccounts().pipe(tap((glAccounts: GlAccountModel[]) => this.glAccounts = glAccounts)),
      this.paymentMethodsService.getPaymentMethods().pipe(tap((paymentMethods: PaymentMethodModel[]) => this.paymentMethods = paymentMethods)),
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries))
    ];
    if (this.route.snapshot.queryParamMap.get('custno')) {
      listOfDependencies.push(this.customersService.getCustomer(this.route.snapshot.queryParamMap.get('custno')).pipe(tap((customer: CustomerModel) => this.defaultCustomer = customer)));
    }
    if (this.route.snapshot.queryParamMap.get('ordno')) {
      listOfDependencies.push(this.ordersService.getOrder(this.route.snapshot.queryParamMap.get('ordno')).pipe(tap((order: OrderModel) => this.defaultOrder = order)));
    }
    return forkJoin(listOfDependencies);
  }

  setCustomer(customer) {
    this.customer = customer;
    this.formBasicInfo.get('billingAddress').reset();
    this.formBasicInfo.get('payto').reset();
    this.resetFormDetails();
  }

  resetFormDetails() {
    (this.formDetails.get('orders') as FormArray).clear();
    (this.formDetails.get('credits') as FormArray).clear();
    (this.formDetails.get('invoices') as FormArray).clear();
    (this.formDetails.get('payments') as FormArray).clear();
    this.formDetails.get('orders').reset();
    this.formDetails.get('credits').reset();
    this.formDetails.get('invoices').reset();
    this.formDetails.get('payments').reset();
    this.formDetails.get('discamt').setValue(0);
    this.formDetails.get('discper').setValue(0);
    this.formDetails.get('amounttotal').setValue(0);
    this.formDetails.get('amount').setValue(0);
    this.formDetails.get('unapplied').setValue(0);
  }

  setOrder(order) {
    this.formDetails.get('amounttotal').setValue(Math.round(order.ordertotal * 100) / 100);
    const newDocForm = this.formsService.getNewOrderForm();
    newDocForm.get('ordno').setValue(order._id);
    newDocForm.get('amount').setValue(Math.round(order.ordertotal * 100) / 100);
    (this.formDetails.get('orders') as FormArray).push(newDocForm);
  }

  cancelReceiptCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
          data: {
            header: 'Are you sure you want to cancel?',
            content: 'Press <b> Yes </b> to cancel receipt create.',
            panelClass: 'dialog-size-small',
            buttons: [
              {text: 'No', cssClass: 'bg-primary-100', role: 'cancel'},
              {
                text: 'Yes', color: 'accent', handler: () => {
                  this.router.navigate(['receivables/receipts/list']);
                }
              }
            ]
          }
        }
      );
    } else {
      this.router.navigate(['receivables/receipts/list']);
    }
  }

  handleSave() {

    this.saving = true;

    const receipt = new ReceiptModel()
      .hydrate(this.formCustomer.value)
      .hydrate(this.formBasicInfo.value)
      .hydrate(this.formDetails.value);

    if (!receipt.document) {
      receipt.document = '';
    }

    this.receiptsService.create(receipt).toPromise().then((newReceipt) => {
      setTimeout(() => {
        this.router.navigate([`receivables/receipts/${newReceipt._id}`], {});
      });
    }).catch((res) => {
      this.snackBar.open(res.error?.message || 'Cannot create the receipt at this time', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    }).finally(() => this.saving = false);
  }

}
