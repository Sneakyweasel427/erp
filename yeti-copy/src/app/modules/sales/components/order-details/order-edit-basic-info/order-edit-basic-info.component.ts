import { forkJoin, lastValueFrom, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { OrderModel } from '../../../models';
import { CustomerGroupModel, CustomerModel, PaymentTermModel, SaleRepModel, ShipmentMethodModel, ShipmentOptionModel } from '../../../../customers/models';
import { Country } from '../../../../../shared/interfaces';
import { ProjectsService, OrdersService } from '../../../services';
import { ItemPriceModel } from '../../../../inventory/models';
import { CustomerGroupsService, CustomersService, PaymentTermsService, SalesRepsService, ShipmentMethodsService, ShipmentOptionsService } from '../../../../customers/services';
import { CountriesService } from '../../../../../shared/services';
import { ItemsService } from '../../../../inventory/services';
import { UserModel } from '../../../../settings/models';
import { UsersService } from '../../../../settings/services';
import { OrderFormsService } from '../../../forms/order-forms.service';
import { LabelValue } from '../../../models/order.model';

interface ModalData {
  order: OrderModel | string;
}

@Component({
  selector: 'app-order-edit-basic-info',
  templateUrl: './order-edit-basic-info.component.html'
})
export class OrderEditBasicInfoComponent implements OnInit {

  formBillTo: FormGroupTyped<Partial<OrderModel>>;
  formBillContact: FormGroupTyped<Partial<OrderModel>>;
  formShipTo: FormGroupTyped<Partial<OrderModel>>;
  formShipContact: FormGroupTyped<Partial<OrderModel>>;
  formOrderSettings: FormGroupTyped<Partial<OrderModel>>;

  loading: boolean;
  errorMessage: string;
  extraSettingsToggle = true;

  order: OrderModel;
  customer: CustomerModel;

  originByOptions: LabelValue[];
  originSourceOptions: LabelValue[];
  orderTypesList = ['order', 'replacement'];

  countries: Country[];
  shipmentMethods: ShipmentMethodModel[];
  shipmentOptions: ShipmentOptionModel[];
  paymentTerms: PaymentTermModel[];
  priceLists: ItemPriceModel[];
  tags: string[];
  salesReps: SaleRepModel[];
  users: UserModel[];
  customerGroups: CustomerGroupModel[];

  constructor(private dialogRef: MatDialogRef<OrderEditBasicInfoComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private snackBar: MatSnackBar, private countriesService: CountriesService, private itemsService: ItemsService, private ordersService: OrdersService,
              private customersService: CustomersService, private orderFormService: OrderFormsService, private shipmentMethodsService: ShipmentMethodsService,
              private shipmentOptionsService: ShipmentOptionsService, private paymentTermsService: PaymentTermsService, private salesRepsService: SalesRepsService,
              private usersService: UsersService, private customerGroupsService: CustomerGroupsService) { }

  ngOnInit() {
    this.loading = true;

    this.formBillTo = this.orderFormService.getOrderBillToForm();
    this.formBillContact = this.orderFormService.getOrderBillContactForm();
    this.formShipTo = this.orderFormService.getOrderShipToForm();
    this.formShipContact = this.orderFormService.getOrderShipContactForm();
    this.formOrderSettings = this.orderFormService.getOrderSettingsForm();

    const orderId = this.modalData.order instanceof OrderModel ? this.modalData.order._id : this.modalData.order;

    this.ordersService.getOrder(orderId, {lock: 'true'}).toPromise().then((order) => {
    this.order = order;
    
	  if (this.order.type == 'quote') {
	  	this.orderTypesList = ['quote'];
	  }

    this.fetchFormsRequiredData();
    }).catch((res:any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    });
  }

  fetchFormsRequiredData() {
    forkJoin([
      this.shipmentMethodsService.getShipmentMethods().pipe(tap((shipments) => this.shipmentMethods = shipments)),
      this.customersService.getCustomer(this.order.custno).pipe(tap((customer: CustomerModel) => this.customer = customer)),
      this.customerGroupsService.getCustomerGroups().pipe(tap((customerGroups: CustomerGroupModel[]) => this.customerGroups = customerGroups)),
      this.salesRepsService.getSalesReps().pipe(tap((salesReps: SaleRepModel[]) => this.salesReps = salesReps)),
      this.usersService.findUsers().pipe(tap((users: UserModel[]) => this.users = users)),
      this.shipmentOptionsService.getShipmentOptions().pipe(tap((shipmentOptions) => this.shipmentOptions = shipmentOptions)),
      this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms) => this.paymentTerms = paymentTerms)),
      this.itemsService.getItemPriceList().pipe(tap((priceLists) => this.priceLists = priceLists)),
      this.ordersService.getTags().pipe(tap((tags) => this.tags = tags)),
      this.ordersService.getOrderSettings().pipe(tap((orderSettings: any) => {
        this.originSourceOptions = orderSettings.originSourceOptions;
        this.originByOptions = orderSettings.originByOptions;
      })),
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries))
    ]).toPromise().then(() => {
      this.formBillTo.patchValue(this.order);
      this.formBillContact.patchValue(this.order);
      this.formShipTo.patchValue(this.order);
      this.formShipContact.patchValue(this.order);
      this.formOrderSettings.patchValue(this.order);
      // on edit we need to mark them all as touched to show errors
      this.formBillTo.markAllAsTouched();
      this.formBillContact.markAllAsTouched();
      this.formShipTo.markAllAsTouched();
      this.formShipContact.markAllAsTouched();
      this.formOrderSettings.markAllAsTouched();
    }).catch((res:any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.formBillTo.invalid || this.formBillContact.invalid || this.formShipTo.invalid ||
        this.formShipContact.invalid || this.formOrderSettings.invalid) {
      return;
    }

    this.loading = true;

    this.order.hydrate(this.formBillTo.value);
    this.order.hydrate(this.formBillContact.value);
    this.order.hydrate(this.formShipTo.value);
    this.order.hydrate(this.formShipContact.value);
    this.order.hydrate(this.formOrderSettings.value);

    this.ordersService.update(this.order).toPromise().then((newOrder) => {
      this.dialogRef.close(newOrder);
      this.snackBar.open('Order was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message || 'Order could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    lastValueFrom(this.ordersService.getOrder(this.order._id, { lock: 'false' }));
    this.dialogRef.close();
  }
}
