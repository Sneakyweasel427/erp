import { Component, Inject, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { forkJoin, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ClaimModel } from '../../../../models/claim.model';
import { ClaimFormsService } from '../../../../forms/claims-forms.service';
import { ClaimsService } from '../../../../services/claim.service';

import { LabelValue, SettingsModel } from '../../../../models/settings.model';
import { LocationsService } from '../../../../../inventory/services';
import { CountriesService } from '../../../../../../shared/services';
import { ItemLocationModel } from '../../../../../inventory/models';
import { Country } from '../../../../../../shared/interfaces';

interface ModalData {
  claim: ClaimModel | string;
}

@Component({
  selector: 'app-claim-close',
  templateUrl: './claim-close.component.html'
})
export class ClaimCloseComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  claim: ClaimModel;
  freightCharges: LabelValue[];
  resolutions: SettingsModel['resolutions'] = [];

  formCloseClaim: FormGroupTyped<Partial<ClaimModel>>;

  locations: ItemLocationModel[];
  countries: Country[];

  constructor(private dialogRef: MatDialogRef<ClaimCloseComponent>, private claimFormsService: ClaimFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private claimsService: ClaimsService, private snackBar: MatSnackBar, private locationsService: LocationsService, private countriesService: CountriesService) { }

  ngOnInit() {
    this.loading = true;
    this.formCloseClaim = this.claimFormsService.getCloseClaimForm();
    this.freightCharges = [
      { label: 'Customer', value: 'CUSTOMER' },
      { label: 'Vendor', value: 'VENDOR' }
    ];

    const claimID = this.modalData.claim instanceof ClaimModel ? this.modalData.claim._id : this.modalData.claim;

    forkJoin([
      this.claimsService.getClaim(claimID, {lock: 'true'}).pipe(tap((claim: ClaimModel) => this.claim = claim)),
      this.claimsService.getClaimSettings().pipe(tap((settings: SettingsModel) => this.resolutions = settings.resolutions)),
      this.locationsService.getLocations().pipe(tap((locations: ItemLocationModel[]) => this.locations = locations)),
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries))
    ]).toPromise().then(() => {
      this.formCloseClaim.patchValue(this.claim);
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.claimsService.getClaim(this.claim._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }

  save() {
    const resolution = this.resolutions.find(el => this.formCloseClaim.get('resolution').value === el.value);
    if (this.formCloseClaim.invalid) {
      this.formCloseClaim.markAllAsTouched();
      if (resolution.value === 'REPLACE') {
        return;
      }
    }
    this.loading = true;
    if (resolution.value !== 'REPLACE') {
      this.formCloseClaim.get('shippReplacement.address').setValue('');
      this.formCloseClaim.get('shippReplacement.city').setValue('');
      this.formCloseClaim.get('shippReplacement.state').setValue('');
      this.formCloseClaim.get('shippReplacement.country').setValue('');
      this.formCloseClaim.get('shippReplacement.zip').setValue('');
      this.formCloseClaim.get('shippReplacement.isValid').setValue('');
      this.formCloseClaim.get('shippReplacement.rdi').setValue('');
      this.formCloseClaim.get('shippReplacement.notes').setValue('');
      this.formCloseClaim.get('replaceContact.name').setValue('');
      this.formCloseClaim.get('replaceContact.email').setValue('');
      this.formCloseClaim.get('replaceContact.phone').setValue('');
    }
    if (resolution.return === false) {
      this.formCloseClaim.get('return_location').setValue('');
    }

    const payload = {
      return_location: this.formCloseClaim.get('return_location').value,
      freight_charges: this.formCloseClaim.get('freight_charges').value,
      resolution: this.formCloseClaim.get('resolution').value,
      shippReplacement: this.formCloseClaim.get('shippReplacement').value,
      replaceContact: this.formCloseClaim.get('replaceContact').value
    };

    this.claimsService.close(this.claim._id, payload).toPromise().then((claim: ClaimModel) => {
      this.dialogRef.close(claim);
      this.snackBar.open('Claim was closed successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Claim could not be closed. Try again later.';
    }).finally(() => this.loading = false);
  }

}
