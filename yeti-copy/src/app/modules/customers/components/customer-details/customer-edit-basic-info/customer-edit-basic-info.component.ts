import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';
import { forkJoin, lastValueFrom, of } from 'rxjs';

import { CustomerGroupsService, CustomersService, ShipmentMethodsService, CompanyStatusService, ShipmentOptionsService } from '../../../services';
import { CustomerModel, ShipmentMethodModel, CustomerGroupModel, CompanyStatusModel, ShipmentOptionModel } from '../../../models';
import { Country } from 'src/app/shared/interfaces';
import { ItemLocationModel } from 'src/app/modules/inventory/models';
import { CountriesService } from 'src/app/shared/services';
import { CustomerFormsService } from '../../../forms/forms.service';
import { LocationsService } from 'src/app/modules/inventory/services/locations.service';

interface ModalData {
  customer: CustomerModel | string;
}

@Component({
  selector: 'app-customer-edit-basic-info',
  templateUrl: './customer-edit-basic-info.component.html'
})
export class CustomerEditBasicInfoComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  customer: CustomerModel;
  statuses: CompanyStatusModel[] = [];
  countries: Country[] = [];
  customerGroups: CustomerGroupModel[] = [];
  shipmentMethods: ShipmentMethodModel[];
  shipmentOptions: ShipmentOptionModel[];
  itemLocations: ItemLocationModel[];

  formBasicInfo: FormGroupTyped<Partial<CustomerModel>>;
  formCustomerOptions: FormGroupTyped<Partial<CustomerModel>>;

  constructor(private dialogRef: MatDialogRef<CustomerEditBasicInfoComponent>, private customerFormService: CustomerFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private countriesService: CountriesService, private customersService: CustomersService, private locationsService: LocationsService, private snackBar: MatSnackBar,
              private shipmentMethodsService: ShipmentMethodsService,private shipmentOptionsService: ShipmentOptionsService, private customerGroupsService: CustomerGroupsService, private companyStatusService: CompanyStatusService) { }

  ngOnInit() {
    this.loading = true;

    this.formBasicInfo = this.customerFormService.getBasicInfoForm();
    this.formCustomerOptions = this.customerFormService.getCustomerSetupForm();

    const customerId = this.modalData.customer instanceof CustomerModel ? this.modalData.customer._id : this.modalData.customer;

    forkJoin([
      this.customersService.getCustomer(customerId, { lock: 'true' }).pipe(tap((customer: CustomerModel) => this.customer = customer)),
      this.customerGroupsService.getCustomerGroups().pipe(tap((groups: CustomerGroupModel[]) => this.customerGroups = groups)),
      this.shipmentMethodsService.getShipmentMethods().pipe(tap((shipmentMethods: ShipmentMethodModel[]) => this.shipmentMethods = shipmentMethods)),
      this.shipmentOptionsService.getShipmentOptions().pipe(tap((shipmentOptions: ShipmentOptionModel[]) => this.shipmentOptions = shipmentOptions)),
      this.locationsService.getLocations().pipe(tap((itemLocations: ItemLocationModel[]) => this.itemLocations = itemLocations)),
      this.companyStatusService.getStatuses().pipe(tap((statuses) => this.statuses = statuses)),
      of(this.countriesService.getCountries()).pipe(tap((countries) => this.countries = countries))
    ]).toPromise().then(() => {
      this.formBasicInfo.patchValue(this.customer);
      this.formCustomerOptions.patchValue(this.customer);
      this.formBasicInfo.markAllAsTouched();
      this.formCustomerOptions.markAllAsTouched();
    }).catch((res:any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.formBasicInfo.invalid || this.formCustomerOptions.invalid) { return; }

    this.loading = true;

    this.customer.hydrate(this.formBasicInfo.value);
    this.customer.hydrate(this.formCustomerOptions.value);

    this.customersService.update(this.customer).toPromise().then(() => {
      this.dialogRef.close(this.customer);
      this.snackBar.open('Customer was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res:any) => {
      this.errorMessage = res.error?.message || 'Customer could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    lastValueFrom(this.customersService.getCustomer(this.customer._id, { lock: 'false' }));
    this.dialogRef.close();
  }
}
