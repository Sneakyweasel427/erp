import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { ClaimModel } from 'src/app/modules/claims/models/claim.model';
import { ClaimFormsService } from 'src/app/modules/claims/forms/claims-forms.service';
import { ClaimsService } from 'src/app/modules/claims/services/claim.service';
import { SettingsModel } from 'src/app/modules/claims/models/settings.model';

interface ModalData {
  claim: ClaimModel | string;
}

@Component({
  selector: 'app-claim-edit-basic-info',
  templateUrl: './claim-edit-basic-info.component.html'
})
export class ClaimEditBasicInfoComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  claim: ClaimModel;
  types: SettingsModel['types'] = [];

  formBasicInfo: FormGroupTyped<Partial<ClaimModel>>;

  constructor(private dialogRef: MatDialogRef<ClaimEditBasicInfoComponent>, private claimFormsService: ClaimFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private claimsService: ClaimsService, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loading = true;
    this.formBasicInfo = this.claimFormsService.getBasicInfoForm();

    const claimId = this.modalData.claim instanceof ClaimModel ? this.modalData.claim._id : this.modalData.claim;

    forkJoin([
      this.claimsService.getClaim(claimId, { lock: 'true' }).pipe(tap((claim: ClaimModel) => this.claim = claim)),
      this.claimsService.getClaimSettings().pipe(tap((settings: SettingsModel) => this.types = settings.types))
    ]).toPromise().then(() => {
      this.formBasicInfo.patchValue(this.claim);
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.formBasicInfo.invalid) { return; }
    this.loading = true;

    this.claim.hydrate(this.formBasicInfo.value);

    this.claimsService.update(this.claim).toPromise().then(() => {
      this.dialogRef.close(this.claim);
      this.snackBar.open('Claim was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Claim could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.claimsService.getClaim(this.claim._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
