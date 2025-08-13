import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { MatStepper } from '@angular/material/stepper';
import { tap } from 'rxjs/operators';
import { forkJoin, lastValueFrom, merge, of, Subscription } from 'rxjs';

import { CountriesService } from '../../../../shared/services';
import { Country } from '../../../../shared/interfaces';
import { OrderModel } from '../../models';
import { CustomerGroupModel, CustomerModel, PaymentTermModel, SaleRepModel, ShipmentMethodModel, ShipmentOptionModel } from '../../../customers/models';
import { ItemLocationModel, ItemPriceModel } from '../../../inventory/models';
import { OrdersService, ProjectsService } from '../../services';
import { LayoutService } from '../../../../layout/layout.service';
import { CustomerGroupsService, CustomersService, PaymentTermsService, SalesRepsService, ShipmentMethodsService, ShipmentOptionsService } from '../../../customers/services';
import { ItemsService } from '../../../inventory/services';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { UsersService } from '../../../settings/services';
import { UserModel } from '../../../settings/models';
import { OrderFormsService } from '../../forms/order-forms.service';
import { CommissionPlanModel } from '../../models/commission-plan.model';
import { CommissionPlansService } from '../../services/commission-plans.service';
import { LabelValue } from '../../models/order.model';
import { AuthService } from '../../../../core/services';
import { CreditCardModel } from '../../../../shared/models';
import { OPTION_EXISTING_CREDIT_CARD, OPTION_NEW_CREDIT_CARD, OPTION_NO_CREDIT_CARD } from '../../forms/order-credit-card-form/order-credit-card-form.component';

@Component({
  selector: 'app-order-create',
  templateUrl: './order-create.component.html'
})
export class PageOrderCreateComponent implements OnInit, OnDestroy {

  @ViewChild('stepper') stepper: MatStepper;
  @ViewChild('collidedCustomers') customerCollisionsTemplate: TemplateRef<any>;

  loading: boolean;
  saving: boolean;
  checkingCustomer: boolean;

  formBilling: FormGroupTyped<Partial<OrderModel>>;
  formShipping: FormGroupTyped<Partial<OrderModel>>;
  formSettings: FormGroupTyped<Partial<OrderModel>>;
  formItemsAndMisc: FormGroupTyped<Partial<OrderModel>>;
  formSaleReps: FormGroupTyped<Partial<OrderModel>>;
  formCreditCard: FormGroup;
  formOrderType: FormGroupTyped<Partial<OrderModel>>;

  order: OrderModel;
  customer: CustomerModel;
  customerGroups: CustomerGroupModel[];
  creditCards: CreditCardModel[];
  shipmentMethods: ShipmentMethodModel[];
  shipmentOptions: ShipmentOptionModel[];
  saleReps: SaleRepModel[];
  itemLocations: ItemLocationModel[];
  paymentTerms: PaymentTermModel[];
  priceLists: ItemPriceModel[];
  countries: Country[];
  users: UserModel[];
  tags: string[];
  defaultCustomer: CustomerModel;
  commissionPlans: CommissionPlanModel[];
  saleRepsCommissionType: string;

  sameShippingAsBilling = false;
  orderTypesList = ['order', 'orderHFC', 'quote', 'replacement'];
  originByOptions: LabelValue[];
  originSourceOptions: LabelValue[];

  customerSearchResults: CustomerModel[];
  customerSearchDialog: MatDialogRef<DialogComponent>;
  customerCollisionResults: MatDialogRef<DialogComponent>;
  customerCollisions: any[];

  formChanges: boolean;
  formsChangeSub: Subscription;
  customerSearch: boolean;
  extraSettingsToggle = false;

  constructor(private ordersService: OrdersService, private orderFormsService: OrderFormsService, private layoutService: LayoutService,
              private countriesService: CountriesService, private customersService: CustomersService, private itemsService: ItemsService,
              private usersService: UsersService, private snackBar: MatSnackBar, private router: Router, public dialog: MatDialog,
              private shipmentMethodsService: ShipmentMethodsService, private shipmentOptionsService: ShipmentOptionsService,
              private paymentTermsService: PaymentTermsService, private salesRepsService: SalesRepsService, private route: ActivatedRoute,
              private commissionPlansService: CommissionPlansService, public authService: AuthService, private customerGroupsService: CustomerGroupsService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'New Order / Quote'
    });

    this.formBilling = this.orderFormsService.getOrderBillingForm();
    this.formShipping = this.orderFormsService.getOrderShippingForm();
    this.formSettings = this.orderFormsService.getOrderSettingsForm();
    this.formItemsAndMisc = this.orderFormsService.getItemsAndMiscsForm();
    this.formCreditCard = this.orderFormsService.getCreditCardForm();
    this.formSaleReps = this.orderFormsService.getSalesRepsForm();
    this.formOrderType = this.orderFormsService.getOrderTypeForm();

    this.fetchFormsRequiredData().then(() => {
      this.formSaleReps = this.orderFormsService.getSalesRepsForm(this.saleRepsCommissionType);
    });

    this.order = new OrderModel().hydrate({
      type: 'order'
    });
    this.patchForms(this.order);

    // Check for changes
    this.formsChangeSub = merge(
      this.formBilling.valueChanges,
      this.formShipping.valueChanges,
      this.formSettings.valueChanges,
      this.formItemsAndMisc.valueChanges,
      this.formCreditCard.valueChanges,
      this.formSaleReps.valueChanges,
      this.formOrderType.valueChanges
    ).subscribe((values) => {
      this.formChanges = true;
      // check if we need to uncheck the "Same as billing" box
      if ((values.shipto || values.shipcontact) && this.formShipping.dirty) {
        this.sameShippingAsBilling = false;
      }
    });
  }

  ngOnDestroy() {
    this.formsChangeSub.unsubscribe();
  }

  fetchFormsRequiredData() {
    this.loading = true;

    return this.fetchDependencies().toPromise().then(() => {
        this.order.shipping.shipmethod = this.shipmentOptions.find(el => !!el.default)?._id || '';
        this.patchForms(this.order);

        if (this.defaultCustomer) {
          this.selectCustomer(this.defaultCustomer);
        }
        this.loading = false;
      })
      .catch((res: any) => {
        const snackBarRef = this.snackBar.open(res.error?.message || 'There was an error', 'Retry', { panelClass: ['bg-accent-600', 'text-white'] });
        snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
      });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.shipmentMethodsService.getShipmentMethods().pipe(tap((shipments: ShipmentMethodModel[]) => this.shipmentMethods = shipments)),
      this.shipmentOptionsService.getShipmentOptions().pipe(tap((shipmentOptions: ShipmentOptionModel[]) => this.shipmentOptions = shipmentOptions)),
      this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)),
      this.salesRepsService.getSalesReps().pipe(tap((salesReps: SaleRepModel[]) => this.saleReps = salesReps)),
      this.itemsService.getItemsLocations().pipe(tap((itemLocations: ItemLocationModel[]) => this.itemLocations = itemLocations)),
      this.itemsService.getItemPriceList().pipe(tap((priceLists: ItemPriceModel[]) => this.priceLists = priceLists)),
      this.ordersService.getTags().pipe(tap((tags: string[]) => this.tags = tags)),
      this.usersService.findUsers().pipe(tap((users: UserModel[]) => this.users = users)),
      this.customerGroupsService.getCustomerGroups().pipe(tap((customerGroups: CustomerGroupModel[]) => this.customerGroups = customerGroups)),
      this.ordersService.getOrderSettings().pipe(tap((orderSettings: any) => {
          this.saleRepsCommissionType = orderSettings.saleRepsCommissionType;
          this.originSourceOptions = orderSettings.originSourceOptions;
          this.originByOptions = orderSettings.originByOptions;
      })),
      this.commissionPlansService.getCommissionPlans().pipe(tap((commissionplan: CommissionPlanModel[]) => this.commissionPlans = commissionplan)),
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries))
    ];
    if (this.route.snapshot.queryParamMap.get('custno')) {
     listOfDependencies.push(this.customersService.getCustomer(this.route.snapshot.queryParamMap.get('custno')).pipe(tap((customer: CustomerModel) => this.defaultCustomer = customer)));
    }

    return forkJoin(listOfDependencies);
  }

  patchForms(order: OrderModel) {
    this.formBilling.patchValue(order);
    this.formShipping.patchValue(order);
    this.formSettings.patchValue(order);
    this.formItemsAndMisc.patchValue(order);
    this.formOrderType.patchValue(order);

    if ((this.formSaleReps.get('salereps.reps') as FormArray).length !== this.order.salereps.reps.length) {
      (this.formSaleReps.get('salereps.reps') as FormArray).clear();
      this.order.salereps.reps.forEach((rep) => {
        this.addSaleRepFormControl(rep);
      });
    }
    this.formSaleReps.patchValue(order);
  }

  onStepChanged(event: StepperSelectionEvent) {
    if (event.previouslySelectedStep.completed) {
      const hydratable = [this.formBilling, this.formShipping, this.formSettings, this.formSaleReps, this.formCreditCard];
      if (hydratable.includes(event.previouslySelectedStep.stepControl as FormGroupTyped<Partial<OrderModel>>)) {
        this.order.hydrate(event.previouslySelectedStep.stepControl.value);
      }
    }
    if (!!event.selectedStep.stepControl?.get('items')) {
      this.order.updateOrderTotals();
    }
  }

  searchCustomers(templateRef, searchValue: string) {
    this.customerSearch = true;
    this.customersService.getCollectionHandler().search(searchValue).then((customers: CustomerModel[]) => {
      if (customers.length === 1) {
        this.selectCustomer(customers[0]);
      } else {
        this.customerSearchDialog =  this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Select Customer',
            content: templateRef
          }
        });
        this.customerSearchResults = customers;
        this.customerSearchDialog.afterClosed().toPromise().then(() => this.customerSearchResults = null);
      }
      this.customerSearch = false;
    }).catch((res: any) => {
      this.customerSearch = false;
      this.snackBar.open(res.error.message || 'There was an error', null, { panelClass: ['bg-accent-600', 'text-white'], duration: 6000 });
    });
  }

  selectCustomer(customer: CustomerModel) {
    this.customer = customer;
    this.creditCards = customer.payment.ccsaved;
    this.order.setCustomer(customer);

    this.formBilling.markAsPristine();
    this.formShipping.markAsPristine();
    this.formSettings.markAsPristine();
    this.formSaleReps.markAsPristine();
    this.formCreditCard.reset();
    this.formOrderType.markAsPristine();
    this.patchForms(this.order);
    this.formBilling.get('custname').disable();
    if (this.customerSearchDialog) {
      this.customerSearchDialog.close();
    }
  }

  removeCustomer() {
    this.customer = null;
    this.creditCards = null;
    this.order.removeCustomer();
    this.patchForms(this.order);
    this.formCreditCard.reset();
    this.formBilling.get('custname').enable();
    this.formBilling.markAsPristine();
  }

  checkCustomerAndContinue(stepper: MatStepper) {
    this.formBilling.markAllAsTouched();
    if (this.formBilling.invalid) {
      return;
    }
    this.customerCollisions = [];

    if (!this.formBilling.get('custno').value) {
      this.checkForCustomerCollisions().then((collisions) => {
        if (!collisions.length) {
          this.order.hydrate(this.formBilling.value);
          stepper.next();
        } else {
          this.customerCollisions = collisions;
          this.customerCollisionResults = this.dialog.open(DialogComponent, {
            panelClass: 'dialog-size-medium',
            disableClose: true,
            data: {
              header: 'Collision detected',
              subHeader: 'The following customers are similar to the one you want to create.',
              content: this.customerCollisionsTemplate,
              disableCloseBtn: true,
              buttons: [
                {text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel'},
                {text: 'Create New Customer', color: 'accent', handler: () => {
                    this.order.hydrate(this.formBilling.value);
                    stepper.next();
                  }
                }
              ]
            }
          });
        }
      });
    } else {
      this.order.hydrate(this.formBilling.value);
      stepper.next();
    }
  }

  private checkForCustomerCollisions() {
    return lastValueFrom(this.customersService.detectCollision({
      address: {
        city: (this.formBilling.get('billto.city').value).toString(),
        country: (this.formBilling.get('billto.country').value).toString(),
        isValid: (this.formBilling.get('billto.isValid').value).toString(),
        state: (this.formBilling.get('billto.state').value).toString(),
        street: (this.formBilling.get('billto.address').value).toString(),
        zip: (this.formBilling.get('billto.zip').value).toString()
      },
      contactname: (this.formBilling.get('billcontact.name').value).toString(),
      custname:  (this.formBilling.get('custname').value).toString(),
      email: [(this.formBilling.get('billcontact.email').value).toString()],
      fax: [(this.formBilling.get('billcontact.fax').value).toString()],
      phone: [(this.formBilling.get('billcontact.phone').value).toString()]
    }));
  }

  selectCollidedCustomer(customer: CustomerModel) {
    if (this.checkingCustomer) {
      this.checkingCustomer = false;
    }
    this.selectCustomer(customer);
    this.customerCollisionResults.close();
  }

  addSaleRepFormControl(saleRep) {
    const saleRepForm = this.orderFormsService.getNewSalesRepForm(this.saleRepsCommissionType) as FormGroupTyped<Partial<SaleRepModel>>;
    saleRepForm.patchValue(saleRep);
    (this.formSaleReps.get('salereps.reps') as FormArray).push(saleRepForm);
  }

  setSameShippingAsBilling(checked) {
    if (checked) {
      this.order.setShippingAsBilling();
    } else {
      this.order.clearShippingDetails();
    }
    this.formShipping.markAsPristine();
    this.patchForms(this.order);
  }

  cancelOrderCreate(): void {
    if (this.formChanges) {
      this.dialog.open(DialogComponent, {
          panelClass: 'dialog-size-auto',
          data: {
            content: '<span class="fs-18">Are you sure  you want to cancel?</span>',
            panelClass: 'dialog-size-small',
            buttons: [
              { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
              { text: 'Yes', color: 'accent', handler: () => this.router.navigate(['sales', 'orders']) }
            ]
          }
        }
      );
    } else {
      this.router.navigate(['sales', 'orders', 'list']);
    }
  }

  handleSave() {
    if (this.authService.isAllowed(['orders.properties.salereps.commission.update', 'orders.properties.salereps.reps.update']) && this.formSaleReps.invalid) {
      this.formSaleReps.markAllAsTouched();
      return;
    }

    if (!this.authService.isAllowed(['orders.properties.salereps.commission.update', 'orders.properties.salereps.reps.update']) && this.formCreditCard.invalid) {
      this.formCreditCard.markAllAsTouched();
      return;
    }

    this.saving = true;

    this.order.hydrate(this.formBilling.value);
    this.order.hydrate(this.formShipping.value);
    this.order.hydrate(this.formSettings.value);
    this.order.hydrate(this.formOrderType.value);

    if (this.authService.isAllowed(['orders.properties.salereps.commission.update', 'orders.properties.salereps.reps.update'])) {
       this.order.hydrate(this.formSaleReps.value);
    }

    this.order.items.forEach((item) => {
      item.unitprice = Number(item.unitprice);
    });
    this.order.misc.forEach((item) => {
      item.value = Number(item.value);
    });

    if (this.formCreditCard.value.option === OPTION_NEW_CREDIT_CARD) {
      this.order.ccattached.internalref = this.formCreditCard.get('newCreditCard.internalref').value;
    }

    if (this.formCreditCard.value.option === OPTION_EXISTING_CREDIT_CARD) {
      const existingCC = this.customer.payment.ccsaved.find((card: CreditCardModel) => card.id === this.formCreditCard.value.existingCreditCardId);
      this.order.ccattached.cardonfile = existingCC.id;
      this.order.ccattached.type = existingCC.creditCard.type;
      this.order.ccattached.number = existingCC.creditCard.number;
      this.order.ccattached.expiration = existingCC.creditCard.expiration;
      this.order.ccattached.holderName = existingCC.creditCard.holderName;
      this.order.ccattached.billingAddress = existingCC.billingAddress;
    }

    lastValueFrom(this.ordersService.create(this.order)).then((newOrder: OrderModel) => {
      setTimeout(() => this.router.navigate(['sales', 'orders', newOrder._id]));
    }).catch((res: any) => {
      this.saving = false;
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 5000, panelClass: ['bg-error', 'text-white'] });
    });
  }
}
