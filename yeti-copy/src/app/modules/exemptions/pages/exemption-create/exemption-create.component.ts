import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, merge, of, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

import { LayoutService } from 'src/app/layout/layout.service';
import { CustomerModel } from 'src/app/modules/customers/models';
import { CustomersService } from 'src/app/modules/customers/services';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { CountryState } from 'src/app/shared/interfaces';
import { CountriesService } from 'src/app/shared/services';
import { ExemptionFormsService } from '../../forms/forms.service';
import { ExemptionCertificateModel } from '../../models/exemption-certificate.model';
import { ExemptionCertificatesService } from '../../services/exemption-certificates.service';

@Component({
  selector: 'app-exemption-create',
  templateUrl: './exemption-create.component.html'
})
export class ExemptionCreateComponent implements OnInit, OnDestroy {

  loading: boolean;
  saving: boolean;

  customer: CustomerModel;
  states: CountryState[];

  formExemptions: FormGroupTyped<Partial<ExemptionCertificateModel>>;
  formsChanged: boolean;
  formsChangeSub: Subscription;

  customerSearch: boolean;
  customerSearchResults: CustomerModel[];
  customerSearchDialog: MatDialogRef<DialogComponent>;

  constructor(private location: Location, private snackBar: MatSnackBar, private layoutService: LayoutService, private exemptionForms: ExemptionFormsService,
              private countriesService: CountriesService, private dialog: MatDialog, private customersService: CustomersService,
              private exemptionsService: ExemptionCertificatesService, private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.layoutService.setPageDetails({ pageTitle: 'New Exemption Cetificate' });

    this.formExemptions = this.exemptionForms.getBasicInfoForm();
    (this.formExemptions.get('validfor') as FormArray).push(this.exemptionForms.getNewStateCertificateForm());

    this.fetchFormsRequiredData();

    // Chech for changes
    this.formsChangeSub = merge(
      this.formExemptions.valueChanges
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
      of(this.countriesService.getCountries()).pipe(tap((countries) => this.states = countries.find(el => el.iso3 === 'USA').states)),
      this.preselectCustomer()
    ]).toPromise()
      .then(() => this.loading = false)
      .catch(() => {
        const snackBarRef = this.snackBar.open('Cannot create a new exemption at this time', 'Retry', { panelClass: ['bg-accent-600', 'text-white'] });
        snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
     });
  }

  preselectCustomer() {
    if (!this.route.snapshot.queryParamMap.has('custno')) {
      return of({});
    } else {
      return this.customersService.getCustomer(this.route.snapshot.queryParamMap.get('custno')).pipe(
        tap((customer: CustomerModel) => this.selectCustomer(customer, false))
      );
    }
  }

  cancelExemptionCreate() {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
        data: {
          header: 'Unsaved changes.',
          content: 'Your form was changed. Are you sure you want to cancel?',
          panelClass: 'dialog-size-small',
          buttons: [
            { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
            { text: 'Yes', color: 'accent', handler: () => { this.location.back(); } }
          ]
        }
      }
      );
    } else {
      this.location.back();
    }
  }

  handleSave() {
    if (this.formExemptions.invalid) { this.formExemptions.markAllAsTouched(); return; }

    this.saving = true;
    const exemption = new ExemptionCertificateModel().hydrate(this.formExemptions.value);
    if (exemption.validfrom === 0 && exemption.validto === 0) {
      const date = new Date();
      date.setFullYear(date.getFullYear() + 10);
      exemption.validto = Math.floor(date.getTime() / 1000);
    }

    this.exemptionsService.create(exemption).toPromise().then(() => {
      this.snackBar.open('Exemption certificate was successfully added', null, { duration: 5000, panelClass: ['bg-success', 'text-white'] });
      this.location.back();
    }).catch(() => {
      this.snackBar.open('Exemption could not be created. Try again later.', null, { duration: 5000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.saving = false);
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
    }).catch(() => {
      this.customerSearch = false;
      this.snackBar.open('There was an error finding a customer. Please try again later.', null, { panelClass: ['bg-accent-600', 'text-white'], duration: 6000 });
    });
  }

  selectCustomer(customer: CustomerModel, emitEvent = true) {
    this.customer = customer;
    this.formExemptions.get('custno').setValue(customer._id, { emitEvent });
    this.formExemptions.get('custname').setValue(customer.custname, { emitEvent });

    if (this.customerSearchDialog) {
      this.customerSearchDialog.close();
    }
  }

}
