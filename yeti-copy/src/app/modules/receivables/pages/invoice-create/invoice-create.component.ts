import { AfterViewInit, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { forkJoin, merge, Subscription } from 'rxjs';
import { InvoiceModel } from '../../models';
import { CustomerModel, SaleRepModel } from '../../../customers/models';
import {MatDialog} from '@angular/material/dialog';
import {Router} from '@angular/router';
import {ReceivablesService} from '../../services';
import {MatSnackBar} from '@angular/material/snack-bar';
import {LayoutService} from '../../../../layout/layout.service';
import {tap} from 'rxjs/operators';
import {DialogComponent} from '../../../../shared/components/dialog/dialog.component';
import { OrderModel } from '../../../sales/models';
import {UntypedFormControl, UntypedFormGroup, Validators} from '@angular/forms';
import {InvoicesFormsService} from '../../forms/invoices-forms.service';
import {SalesRepsService} from '../../../customers/services';
import {OrdersService} from '../../../sales/services';
import {MatSelect} from '@angular/material/select';
import { GlAccountModel } from 'src/app/modules/gl/models/gl-account.model';
import {GlAccountsService} from '../../../gl/services/gl-accounts.service';

@Component({
  selector: 'app-invoice-create',
  templateUrl: './invoice-create.component.html'
})
export class InvoiceCreateComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('typeSelect') typeSelect: MatSelect;

  loading: boolean;
  saving: boolean;
  formsChanged: boolean;
  formsChangeSub: Subscription;
  invoice: InvoiceModel;
  glAccounts: GlAccountModel[];
  salesReps: SaleRepModel[];
  saleRepsCommissionType: string;
  customer: CustomerModel;
  order: OrderModel;
  formInvoiceType: UntypedFormGroup;
  formConfirmation: UntypedFormGroup;

  // Invoice Forms
  formItems: FormGroupTyped<Partial<InvoiceModel>>;
  // AR Invoice Forms
  formDistribution: FormGroupTyped<Partial<InvoiceModel>>;
  formSalesReps: FormGroupTyped<Partial<InvoiceModel>>;
  constructor(private dialog: MatDialog, private router: Router, private invoicesService: ReceivablesService, private formsService: InvoicesFormsService,
              private snackBar: MatSnackBar, private layoutService: LayoutService, private glaService: GlAccountsService,
              private salesRepsService: SalesRepsService, private ordersService: OrdersService, private changeDetectorRef: ChangeDetectorRef) {}
  ngOnInit() {
    this.loading = true;
    this.layoutService.setPageDetails({pageTitle: 'New Invoice'});
    this.formInvoiceType = this.formsService.getInvoiceTypeForm();
    this.formItems = this.formsService.getItemsForm();
    this.formDistribution = this.formsService.getDistributionForm();
    this.formSalesReps = this.formsService.getSalesRepsForm();
    this.formConfirmation = this.formsService.getConfirmationForm();
    this.formsChangeSub = merge(
      this.formInvoiceType.valueChanges,
      this.formItems.valueChanges,
      this.formDistribution.valueChanges,
      this.formSalesReps.valueChanges,
      this.formConfirmation.valueChanges
    ).subscribe(() => {
      this.formsChanged = true;
    });
    this.fetchFormsRequiredData().then(() => {
      this.formSalesReps = this.formsService.getSalesRepsForm(this.saleRepsCommissionType);
      this.loading = false;
    });
  }

  ngAfterViewInit() {
    this.changeDetectorRef.detectChanges();
  }

  ngOnDestroy() {
    this.formsChangeSub.unsubscribe();
  }
  fetchFormsRequiredData() {
    return forkJoin([
      this.glaService.getGlAccounts().pipe(tap((glAccounts: GlAccountModel[]) => this.glAccounts = glAccounts)),
      this.salesRepsService.getSalesReps().pipe((tap((salesReps: SaleRepModel[]) => this.salesReps = salesReps))),
      this.ordersService.getOrderSettings().pipe(tap((orderSettings: any) => this.saleRepsCommissionType = orderSettings.saleRepsCommissionType)),
    ]).toPromise().catch((res: any) => {
      const snackBarRef = this.snackBar.open(res.error?.message || 'There was an error', 'Retry', {panelClass: ['bg-accent-600', 'text-white']});
      snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
    });
  }

  onTypeChange(type) {
    if (type === 'general') {
      if (this.formInvoiceType.get('custno')) {
        this.formInvoiceType.removeControl('custno');
      }
      this.formInvoiceType.addControl('ordno', new UntypedFormControl('', Validators.required));
    } else {
      if (this.formInvoiceType.get('ordno')) {
        this.formInvoiceType.removeControl('ordno');
      }
      this.formInvoiceType.addControl('custno', new UntypedFormControl('', Validators.required));
    }
  }
  setCustomer(customer) {
    if (customer) {
      this.formItems = null;
      this.formConfirmation.reset();
      this.formSalesReps = this.formsService.getSalesRepsForm();
      this.formDistribution = this.formsService.getDistributionForm();
      customer.salereps.reps.forEach((rep) => {
        const newSaleRepForm = this.formsService.getNewSalesRepForm();
        newSaleRepForm.patchValue(rep);
        (this.formSalesReps.get('salesreps.reps') as FormArray).push(newSaleRepForm);
      });
      this.customer = customer;
    } else {
      this.formSalesReps = null;
      this.formDistribution = null;
      this.customer = null;
    }
    this.changeDetectorRef.detectChanges();
  }

  setOrder(order) {
    if (order) {
      this.formItems = null;
      this.formItems = this.formsService.getItemsForm();
      order.items?.forEach((item) => {
        if (item.qtybackord > 0) {
          const newItemForm = this.formsService.getNewItemForm(item);
          (this.formItems.get('items') as FormArray).push(newItemForm);
        }
      });
      order.misc?.forEach((misc) => {
        const newMiscForm = this.formsService.getMiscForm(misc);
        (this.formItems.get('misc') as FormArray).push(newMiscForm);
      });
      this.formItems.get('discper').setValue(order.discper);
      this.formItems.get('taxamt').setValue(order.taxamt);
      this.formSalesReps = null;
      this.formDistribution = null;
      this.order = order;
    } else {
      this.formItems = null;
      this.order = null;
    }
    this.changeDetectorRef.detectChanges();
  }
  cancelInvoiceCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
          data: {
            header: 'Are you sure you want to cancel?',
            content: 'Press <b> Yes </b> to cancel invoice create.',
            panelClass: 'dialog-size-small',
            buttons: [
              {text: 'No', cssClass: 'bg-primary-100', role: 'cancel'},
              {
                text: 'Yes', color: 'accent', handler: () => {
                  this.router.navigate(['receivables/invoices/list']);
                }
              }
            ]
          }
        }
      );
    } else {
      this.router.navigate(['receivables/invoices/list']);
    }
  }
  handleSave() {
    if (this.formConfirmation.invalid ) {
      this.formConfirmation.markAllAsTouched();
      return;
    }
    this.saving = true;
    const invoice = new InvoiceModel();
    if (this.formInvoiceType.get('type').value === 'general' && (this.formItems.get('items') as FormArray).controls.length) {
      const invoiceItemsForm = this.formsService.getItemsForm();
      (this.formItems.get('items') as FormArray).controls.forEach((ctrl) => {
        if (ctrl.get('qtyinv').value > 0) {
          const newItemForm = this.formsService.getNewItemForm(ctrl.value);
          newItemForm.get('qtybackord').setValue(ctrl.get('qtybackord').value - ctrl.get('qtyinv').value);
          newItemForm.get('qtyshipped').setValue(ctrl.get('qtyinv').value);
          newItemForm.removeControl('qtyinv');
          (invoiceItemsForm.get('items') as FormArray).push(newItemForm);
        }
      });
      invoice.hydrate(this.formInvoiceType.value)
             .hydrate(invoiceItemsForm.value)
             .hydrate(this.formConfirmation.value);
    } else {
      invoice.hydrate(this.formInvoiceType.value)
             .hydrate(this.formDistribution.value)
             .hydrate(this.formSalesReps.value)
             .hydrate(this.formConfirmation.value);
    }
    
    let params;
    if (this.typeSelect.value === 'ar') {
      params = {
        send_email: this.formConfirmation.get('sendemail').value,
        type: 'ar'
      };
    } else {
      params = {
        send_email: this.formConfirmation.get('sendemail').value,
      };
    }
    this.invoicesService.create(invoice, params).toPromise().then((newInvoice) => {
      setTimeout(() => {
        this.router.navigate([`receivables/invoices/${newInvoice._id}`], {});
      });
    }).catch(() => {
      this.snackBar.open('Cannot create the invoice at this time', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    }).finally(() => this.saving = false);
  }
}

