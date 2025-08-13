import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CountryState } from 'src/app/shared/interfaces';
import { CountriesService } from 'src/app/shared/services';
import { ExemptionFormsService } from '../../forms/forms.service';
import { ExemptionCertificateModel } from '../../models/exemption-certificate.model';
import { ExemptionCertificatesService } from '../../services/exemption-certificates.service';

interface ModalData {
  exemption: ExemptionCertificateModel | string;
}

@Component({
  selector: 'app-exemption-edit',
  templateUrl: './exemption-edit.component.html'
})
export class ExemptionEditComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  exemption: ExemptionCertificateModel;

  // Dependencies
  states: CountryState[];
  formExemptionCertificates: FormGroupTyped<Partial<ExemptionCertificateModel>>;

  constructor(private dialogRef: MatDialogRef<ExemptionEditComponent>, private exemptionFormService: ExemptionFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private countriesService: CountriesService, private exemptionsService: ExemptionCertificatesService, private snackBar: MatSnackBar) { }

  ngOnInit(): void {
    this.loading = true;
    this.formExemptionCertificates = this.exemptionFormService.getBasicInfoForm();
    const exemptionId = this.modalData.exemption instanceof ExemptionCertificateModel ? this.modalData.exemption._id : this.modalData.exemption;

    forkJoin([
      this.exemptionsService.getExemption(exemptionId, { lock: 'true' }).pipe(tap((exemption: ExemptionCertificateModel) => this.exemption = exemption)),
      of(this.countriesService.getCountries()).pipe(tap((countries) => this.states = countries.find(el => el.iso3 === 'USA').states)),
    ]).toPromise().then(() => {
      this.exemption.validfor.forEach(() => {
        (this.formExemptionCertificates.get('validfor') as FormArray).push(this.exemptionFormService.getNewStateCertificateForm());
      });

      this.formExemptionCertificates.patchValue(this.exemption);
      this.formExemptionCertificates.markAllAsTouched();
    }).catch(() => {
      this.dialogRef.close();
      this.snackBar.open('Cannot edit these exemptions at this time', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.formExemptionCertificates.invalid) {
      this.formExemptionCertificates.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.exemption.hydrate(this.formExemptionCertificates.value);

    this.exemptionsService.update(this.exemption).toPromise().then(() => {
      this.dialogRef.close(this.exemption);
      this.snackBar.open('Exemption Certificates were updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch(() => {
      this.errorMessage = 'Exemption Certigicates couldn\'t be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.exemptionsService.getExemption(this.exemption._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }

}
