import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UntypedFormArray } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, lastValueFrom, merge, of, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CustomerGroupsService, CustomersService, SalesRepsService, ShipmentMethodsService, CompanyStatusService, ShipmentOptionsService } from './../../services';
import { CustomerModel, SaleRepModel, ShipmentMethodModel, CustomerGroupModel, CompanyStatusModel, ShipmentOptionModel } from './../../models';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { Address } from 'src/app/shared/components/form-address/form-address.component';
import { ItemLocationModel } from 'src/app/modules/inventory/models';
import { AddressBookContact } from 'src/app/modules/address-book/components/address-book/address-book.component';
import { LayoutService } from 'src/app/layout/layout.service';
import { CustomerFormsService } from '../../forms/forms.service';
import { Country } from 'src/app/shared/interfaces';
import { CountriesService } from 'src/app/shared/services';
import { LocationsService } from 'src/app/modules/inventory/services/locations.service';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { CustomerSaleRep } from '../../models/customer.model';
import { OrdersService } from 'src/app/modules/sales/services';
import { CommissionPlanModel } from '../../../sales/models/commission-plan.model';
import { CommissionPlansService } from '../../../sales/services/commission-plans.service';
import { AuthService } from '../../../../core/services';

@Component({
  selector: 'app-customer-create',
  templateUrl: './customer-create.component.html'
})
export class PageCustomerCreateComponent implements OnInit, OnDestroy {

  @ViewChild('colidedCustomers') customerCollisionsTemplate: TemplateRef<any>;

  loading: boolean;
  saving: boolean;
  customerCollisions: any[];

  customerGroups: CustomerGroupModel[];
  shipmentMethods: ShipmentMethodModel[];
  shipmentOptions: ShipmentOptionModel[];
  saleReps: SaleRepModel[];
  commissionPlans: CommissionPlanModel[];
  itemLocations: ItemLocationModel[];
  countries: Country[];
  statuses: CompanyStatusModel[] = [];

  formBasicInfo: FormGroupTyped<Partial<CustomerModel>>;
  formAddressbook: FormGroupTyped<Partial<CustomerModel>>;
  formCustomerSetup: FormGroupTyped<Partial<CustomerModel>>;
  formSalesReps: FormGroupTyped<Partial<CustomerModel>>;
  formsChanged: boolean;
  formsChangeSub: Subscription;
  saleRepsCommissionType: string;

  constructor(private customersService: CustomersService, private locationsService: LocationsService, private customerFormService: CustomerFormsService, private router: Router,
              public dialog: MatDialog, private layoutService: LayoutService, private countriesService: CountriesService, private snackBar: MatSnackBar,
              private shipmentMethodsService: ShipmentMethodsService, private shipmentOptionsService: ShipmentOptionsService, private customerGroupsService: CustomerGroupsService, private salesRepsService: SalesRepsService,
              private companyStatusService: CompanyStatusService, private ordersService: OrdersService, private commissionPlansService: CommissionPlansService,
              public authService: AuthService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'New Customer'
    });

    this.formBasicInfo = this.customerFormService.getBasicInfoForm();
    this.formAddressbook = this.customerFormService.getAddressbookForm();
    this.formCustomerSetup = this.customerFormService.getCustomerSetupForm();
    this.formSalesReps = this.customerFormService.getSalesRepsForm();

    this.fetchFormsRequiredData().then(() => {
      const defaultShipmentMethod = this.shipmentMethods.find((shipmentMethod: ShipmentMethodModel) => shipmentMethod.default);
      const defaultItemLocation = this.itemLocations.find((location: ItemLocationModel) => location.default);
      const defaultCommissionPlan = this.commissionPlans.find((plan: CommissionPlanModel) => plan.default);
      const defaultStatus = this.statuses.find((status:any) => status.default);
      const defaultShipmentOption = this.shipmentOptions.find((shipmentOption: ShipmentOptionModel) => shipmentOption.default);

      if (defaultShipmentMethod) {
        this.formCustomerSetup.get('options').get('shipvia').setValue(defaultShipmentMethod._id);
      }
      if (defaultShipmentOption) {
        this.formCustomerSetup.get('options').get('shipmethod').setValue(defaultShipmentOption._id);
      }
      if (defaultItemLocation) {
        this.formCustomerSetup.get('options').get('shipfrom').setValue(defaultItemLocation._id);
      }
      if (defaultCommissionPlan) {
        (this.formSalesReps.get('salereps.reps') as UntypedFormArray).controls.forEach((ctrl) => {
          ctrl.get('commplanid').setValue(defaultCommissionPlan._id);
        });
      }
      if (defaultStatus) {
        this.formBasicInfo.get('status').setValue(defaultStatus._id);
      }

      this.formSalesReps = this.customerFormService.getSalesRepsForm(this.saleRepsCommissionType);

      // Add initial sale rep
      const newSaleRepForm = this.customerFormService.getNewSalesRepForm();
      newSaleRepForm.get('percentage').setValue(100);
      (this.formSalesReps.get('salereps').get('reps') as FormArrayTyped<SaleRepModel>).push(newSaleRepForm);
    });

    // Add initial addreessbook entry
    this.addContactPerson({ isMainContact: true });

    // Chech for changes
    this.formsChangeSub = merge(
      this.formBasicInfo.valueChanges,
      this.formAddressbook.valueChanges,
      this.formCustomerSetup.valueChanges,
      this.formSalesReps.valueChanges
    ).subscribe(() => {
      this.formsChanged = true;
    });
  }

  ngOnDestroy() {
    this.formsChangeSub.unsubscribe();
  }

  fetchFormsRequiredData() {
    this.loading = true;

    return forkJoin([
      this.customerGroupsService.getCustomerGroups().pipe((tap((groups) => this.customerGroups = groups))),
      this.shipmentMethodsService.getShipmentMethods().pipe((tap((shipmentMethods: ShipmentMethodModel[]) => this.shipmentMethods = shipmentMethods))),
      this.shipmentOptionsService.getShipmentOptions().pipe((tap((shipmentOptions: ShipmentOptionModel[]) => this.shipmentOptions = shipmentOptions))),
      this.locationsService.getLocations().pipe((tap((itemLocations) => this.itemLocations = itemLocations))),
      this.salesRepsService.getSalesReps().pipe((tap((saleReps) => this.saleReps = saleReps))),
      this.companyStatusService.getStatuses().pipe((tap((statuses) => this.statuses = statuses))),
      this.ordersService.getOrderSettings().pipe(tap((orderSettings: any) => this.saleRepsCommissionType = orderSettings.saleRepsCommissionType)),
      this.commissionPlansService.getCommissionPlans().pipe(tap((commissionPlans) => this.commissionPlans = commissionPlans)),
      of(this.countriesService.getCountries()).pipe((tap((countries) => this.countries = countries)))
    ]).toPromise()
      .then(() => {
        this.loading = false;
      })
      .catch((res:any) => {
        const snackBarRef = this.snackBar.open(res.error?.message || 'There was an error', 'Retry', { panelClass: ['bg-accent-600', 'text-white'] });
        snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
      });
  }

  cancelCustomerCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
        panelClass: 'dialog-size-auto',
        data: {
          content: '<span class="fs-18">Are you sure you want to cancel?</span>',
          panelClass: 'dialog-size-small',
          buttons: [
            { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
            { text: 'Yes', color: 'accent', handler: () => { this.router.navigate(['customers/customers/list']); } }
          ]
        }
      }
      );
    } else {
      this.router.navigate(['customers/customers/list']);
    }
  }

  showCollisionDialog(customerCollisions) {
    this.customerCollisions = customerCollisions;

   this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {
        header: 'Collision detected',
        subHeader: 'The following customers are similar to the one you want to create.',
        content: this.customerCollisionsTemplate,
        disableCloseBtn: true,
        buttons: [
          { text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel',  handler: () => this.saving = false },
          { text: 'Create New Customer', color: 'accent', handler: () => this.createCustomer() }
        ]
      }
    });
  }

  handleSave() {
    
    if (this.authService.isAllowed(['customers.properties.salereps.commission.update','customers.properties.salereps.reps.update']) && this.formSalesReps.invalid) {
        this.formSalesReps.markAllAsTouched(); return;
    }
    if (!this.authService.isAllowed(['customers.properties.salereps.commission.update','customers.properties.salereps.reps.update']) && this.formCustomerSetup.invalid) {
      this.formCustomerSetup.markAllAsTouched(); return;
    }

    this.saving = true;

    const billing = this.formBasicInfo.get('billing') as FormGroupTyped<Address>;
    const firstContact = (this.formAddressbook.get('addressbook') as FormArrayTyped<AddressBookContact>).at(0) as FormGroupTyped<AddressBookContact>;

    this.customersService.detectCollision({
      address: {
        city: billing.get('city').value,
        country: billing.get('country').value,
        isValid: billing.get('isValid').value,
        state: billing.get('state').value,
        street: billing.get('address').value,
        zip: billing.get('zip').value
      },
      contactname: firstContact.get('firstname').value,
      custname: this.formBasicInfo.get('custname').value,
      email: [billing.get('email').value],
      fax: [billing.get('fax').value],
      phone: [billing.get('phone').value]
    }).toPromise().then((customerCollisions) => {
      if (customerCollisions.length) {
        this.showCollisionDialog(customerCollisions);
      } else {
        this.createCustomer();
      }
    }).catch((res:any) => {
      this.saving = false;
      const snackbarRef = this.snackBar.open(res.error?.message, 'Retry', { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
      snackbarRef.onAction().toPromise().then(() => {
        this.handleSave();
      });
    });
  }

  createCustomer() {

    const customer = new CustomerModel()
      .hydrate(this.formBasicInfo.value)
      .hydrate(this.formAddressbook.value)
      .hydrate(this.formCustomerSetup.value);

      if (this.authService.isAllowed(['customers.properties.salereps.commission.update', 'customers.properties.salereps.reps.update'])) {
        customer.hydrate(this.formSalesReps.value)
      }

      lastValueFrom( this.customersService.create(customer)).then((newCustomer: CustomerModel) => {
          setTimeout(() => this.router.navigate(['customers', 'customers', newCustomer._id]));
      }).catch((res: any) => {
        this.saving = false;
        this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
      });
  }

  onStepChanged(event: StepperSelectionEvent) {
    if (event.selectedStep.stepControl.get('salereps') && !event.selectedStep.stepControl.get('salereps').touched) {
      this.salesRepsService.getSalesRepByTeritory(this.formCustomerSetup.get('idgrp').value, this.formBasicInfo.get('billing').get('country').value, this.formBasicInfo.get('billing').get('state').value, this.formBasicInfo.get('billing').get('zip').value).toPromise()
      .then((res:any) => {
        if (res.reps?.length) {
          (this.formSalesReps.get('salereps').get('reps') as FormGroupTyped<CustomerSaleRep>).patchValue(res.reps);
          if (this.saleRepsCommissionType !== 'line') {
            this.formSalesReps.get('salereps').get('commission').setValue(res.commission);
          }
        }
       })
      .catch((res:any) => {
        const snackBarRef = this.snackBar.open(res.error.message || 'There was an error', 'Retry', { panelClass: ['bg-accent-600', 'text-white'] });
        snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
      });
    }
  }

  addContactPerson({ isMainContact }: { isMainContact?: boolean } = {}) {
    const contactPerson = this.customerFormService.getNewContactPersonForm({ isMainContact });
    const contactPhoneArray = contactPerson.get('phone') as UntypedFormArray;
    const contactWorkPhone = contactPhoneArray.at(0);
    const contactEmailArray = contactPerson.get('email') as UntypedFormArray;
    const contactEmail = contactEmailArray.at(0);

    contactPerson.get('sameAsBilling').valueChanges
      .subscribe((isChecked: boolean) => {
        if (isChecked) {
          const phone = this.formBasicInfo.get('billing').get('phone').value;
          const email = this.formBasicInfo.get('billing').get('email').value;

          contactEmail.get('value').setValue(email);
          contactWorkPhone.get('value').setValue(phone);
        } else {
          contactEmail.get('value').setValue('');
          contactWorkPhone.get('value').setValue('');
        }
      });
    (this.formAddressbook.get('addressbook') as FormArrayTyped<AddressBookContact>).push(contactPerson);
  }

  removeAddressContactPersonAt(addressFormGroupIndex: number) {
    (this.formAddressbook.get('addressbook') as FormArrayTyped<AddressBookContact>).removeAt(addressFormGroupIndex);
  }
}
