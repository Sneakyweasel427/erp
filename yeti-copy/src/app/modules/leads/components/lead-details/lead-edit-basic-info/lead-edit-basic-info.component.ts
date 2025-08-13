import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { forkJoin, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';

import { LeadFormsService } from '../../../forms/forms.service';
import { Country } from '../../../../../shared/interfaces';
import { CountriesService } from '../../../../../shared/services';
import { CustomerGroupModel, SaleRepModel } from '../../../../customers/models';
import { LeadModel } from '../../../models/lead.model';
import { CustomerGroupsService, SalesRepsService } from '../../../../customers/services';
import { LeadsService } from '../../../services/leads.service';
import { Address } from 'src/app/shared/components/form-address/form-address.component';

interface ModalData {
  lead: LeadModel| string;
}

@Component({
  selector: 'app-lead-edit-basic-info',
  templateUrl: './lead-edit-basic-info.component.html'
})
export class LeadEditBasicInfoComponent implements OnInit {
  lead: LeadModel;
  customerGroups: CustomerGroupModel[];
  saleReps: SaleRepModel[];
  loading: boolean;
  countries: Country[];
  errorMessage: string;

  form: FormGroupTyped<Partial<LeadModel>>;
  addressForm: FormGroupTyped<Partial<Address>>;

  constructor(private dialogRef: MatDialogRef<LeadEditBasicInfoComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private leadFormService: LeadFormsService, private leadService: LeadsService, private customerGroupService: CustomerGroupsService,
              private countriesService: CountriesService, private salesRepsService: SalesRepsService,
              private matSnackbar: MatSnackBar) {}

  ngOnInit() {
    this.loading = true;
    const leadId = this.modalData.lead instanceof LeadModel ? this.modalData.lead._id : this.modalData.lead;

    forkJoin([
      this.leadService.getLead(leadId, { lock: 'true' }).pipe(tap((lead) => this.lead = lead)),
      this.customerGroupService.getCustomerGroups().pipe(tap((customerGroups) => this.customerGroups = customerGroups)),
      this.salesRepsService.getSalesReps().pipe(tap((saleReps) => this.saleReps = saleReps)),
      of(this.countriesService.getCountries()).pipe(tap((countries) => this.countries = countries))
    ]).toPromise().then(() => {
      this.form = this.leadFormService.getLeadBasicInfoForm();
      this.form.patchValue(this.lead);
      this.form.markAllAsTouched();

      this.addressForm = this.leadFormService.getAddressForm();
      this.addressForm.get('address').setValue(this.lead.address1);
      this.addressForm.get('notes').setValue(this.lead.address2);
      this.addressForm.get('city').setValue(this.lead.city);
      this.addressForm.get('state').setValue(this.lead.state);
      this.addressForm.get('zip').setValue(this.lead.zip);
      this.addressForm.get('country').setValue(this.lead.country);
      this.addressForm.get('rdi').setValue(this.lead.addrRdi);
      this.addressForm.get('isValid').setValue(this.lead.addrValid);
    }).catch((res: any) => {
      this.dialogRef.close();
      this.matSnackbar.open(res.error.message || 'There was an error', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.form.invalid || this.addressForm.invalid) { return; }

    this.loading = true;
    this.lead.hydrate(this.form.value);

    // match fields from address format to lead address attributes
    this.lead.address1 = this.addressForm.value.address ;
    this.lead.city = this.addressForm.value.city;
    this.lead.zip = this.addressForm.value.zip;
    this.lead.country = this.addressForm.value.country;
    this.lead.addrRdi = this.addressForm.value.rdi;
    this.lead.addrValid = this.addressForm.value.isValid;
    this.lead.address2 = this.addressForm.value.notes;
    this.lead.state = this.addressForm.value.state;


    this.leadService.update(this.lead).toPromise().then(() => {
      this.dialogRef.close(this.lead);
      this.matSnackbar.open('Lead was updated successfully', null, {
        duration: 3000,
        panelClass: ['bg-success', 'text-white']
      });
    }).catch((res: any) => {
      this.errorMessage = res.error?.message || 'Lead could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.leadService.getLead(this.lead._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
