import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, merge, of, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { LeadModel } from '../../models/lead.model';
import { CustomerGroupModel, CustomerModel, SaleRepModel } from '../../../customers/models';
import { Country } from '../../../../shared/interfaces';
import { LeadFormsService } from '../../forms/forms.service';
import { LeadsService } from '../../services/leads.service';
import { CustomerGroupsService, CustomersService, SalesRepsService } from '../../../customers/services';
import { CountriesService } from '../../../../shared/services';
import { LayoutService } from '../../../../layout/layout.service';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { Address } from 'src/app/shared/components/form-address/form-address.component';

@Component({
  selector: 'app-lead-create',
  templateUrl: './lead-create.component.html'
})


export class LeadCreateComponent implements OnInit, OnDestroy {
  customerGroups: CustomerGroupModel[];
  customersCollection: CollectionHandler<CustomerModel>;
  customersSearchResults: CustomerModel[] = [];
  saleReps: SaleRepModel[];
  loading: boolean;
  countries: Country[];
  errorMessage: string;

  leadBasicInfoForm: FormGroupTyped<Partial<LeadModel>>;
  addressForm: FormGroupTyped<Partial<Address>>;
  customerMatchForm: FormGroupTyped<Partial<LeadModel>>;

  formsChanged: boolean;
  formsChangeSub: Subscription;

  constructor(private leadFormService: LeadFormsService, private leadService: LeadsService, private customerGroupService: CustomerGroupsService,
              private countriesService: CountriesService, private customersService: CustomersService, private dialog: MatDialog,
              private matSnackbar: MatSnackBar, private layoutService: LayoutService, private router: Router, private salesRepsService: SalesRepsService) {}

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'New Lead'
    });
    
    this.leadBasicInfoForm = this.leadFormService.getLeadBasicInfoForm();
    this.addressForm = this.leadFormService.getAddressForm();
    this.customerMatchForm = this.leadFormService.getCustomerMatchForm();

    forkJoin([
      this.customerGroupService.getCustomerGroups().pipe((tap((customerGroups) => this.customerGroups = customerGroups))),
      this.salesRepsService.getSalesReps().pipe((tap((saleReps) => this.saleReps = saleReps))),
      of(this.countriesService.getCountries()).pipe((tap((countries) => this.countries = countries)))
    ]).toPromise().then();

    this.formsChangeSub = merge(
      this.leadBasicInfoForm.valueChanges,
      this.addressForm.valueChanges,
      this.customerMatchForm.valueChanges
    ).subscribe(() => {
      this.formsChanged = true;
    });
  }

  ngOnDestroy() {
    this.formsChangeSub.unsubscribe();
  }

  onCustomerSelect(customer) {
    this.leadBasicInfoForm.get('salesrep').setValue(customer.salereps.reps[0].repcode);
    this.leadBasicInfoForm.get('idgrp').setValue(customer.idgrp);
    this.leadBasicInfoForm.get('company').setValue(customer.custname);
  }

  cancelLeadCreate() {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
        panelClass: 'dialog-size-auto',
          data: {
            content: '<span class="fs-18">Are you sure you want to cancel?</span>',
            panelClass: 'dialog-size-small',
            buttons: [
              {text: 'No', cssClass: 'bg-primary-100', role: 'cancel'},
              {
                text: 'Yes', color: 'accent', handler: () => {
                  this.router.navigate(['leads']);
                }
              }
            ]
          }
        }
      );
    } else {
      this.router.navigate(['leads']);
    }
  }

  searchForCustomers(searchCustomerMatch: string | null) {
    this.loading = true;

    this.customersCollection = this.customersService.getCollectionHandler().setSearch(searchCustomerMatch);
    this.customersCollection.request().then((customerSearches: CustomerModel[]) => {
      if (customerSearches) {
        this.customersSearchResults = customerSearches;
      }
    }).catch((res:any) => {
      this.matSnackbar.open(res.error.message || 'There was an error', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    }).finally(() => this.loading = false);
  }

  handleSave() {
    this.addressForm.markAllAsTouched();

    if (this.addressForm.invalid) { return; }

    this.loading = true;

    const lead = new LeadModel()
      .hydrate(this.leadBasicInfoForm.value)
      .hydrate(this.customerMatchForm.value);

    lead.status = (lead.custno) ? 'MATCHED' : 'NOMATCH';

    // match fields from address format to lead address attributes
    lead.address1 = this.addressForm.value.address ;
    lead.city = this.addressForm.value.city;
    lead.zip = this.addressForm.value.zip;
    lead.country = this.addressForm.value.country;
    lead.addrRdi = this.addressForm.value.rdi;
    lead.addrValid = this.addressForm.value.isValid;
    lead.address2 = this.addressForm.value.notes;
    lead.state = this.addressForm.value.state;

    this.leadService.create(lead).toPromise().then((newLead: LeadModel) => {
      setTimeout(() => {
        this.router.navigate([`leads/${newLead._id}`], {});
      });
    }).catch((e:any) => {
      this.matSnackbar.open(e.error.message, null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    }).finally(() => this.loading = false);
  }
}
