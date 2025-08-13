import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { lastValueFrom } from 'rxjs';

import { ExemptionCertificateModel } from '../../../models/exemption-certificate.model';
import { ExemptionCertificatesService } from '../../../services/exemption-certificates.service';
import { ExemptionFormsService } from '../../../forms/forms.service';
import { ReasonModel } from '../../../models/reason.model';


interface ModalData {
  exemption: ExemptionCertificateModel;
  action: string;
}
@Component({
  selector: 'app-exemption-change-status',
  templateUrl: './exemption-change-status.component.html',
  styleUrls: ['./exemption-change-status.component.scss']
})
export class ExemptionChangeStatusComponent implements OnInit {

  exemption: ExemptionCertificateModel;
  action: string;
  formGroup: FormGroupTyped<Partial<ExemptionCertificateModel>>;
  reasons: ReasonModel[];
  loading: boolean;
  errorMessage: string;
  constructor(private exemptionCertificatesService: ExemptionCertificatesService, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private snackBar: MatSnackBar,
              private dialogRef: MatDialogRef<ExemptionChangeStatusComponent>, private exemptionFormService: ExemptionFormsService) { }

  ngOnInit() {
    this.loading = true;
    this.exemption = this.modalData.exemption;
    this.action = this.modalData.action;
    this.formGroup = this.exemptionFormService.getReasonForm();
    lastValueFrom(this.exemptionCertificatesService.getExemptionSettings()).then((settings) => {
      if (this.action === 'VALIDATE') {
        this.reasons = settings.reasons_exempt;
      } else {
        this.reasons = settings.reasons_invalid;
      }
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error.message : 'Cannot update this exemption\'s status at this time';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  cancel() {
    this.dialogRef.close();
  }

  save() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }
    this.loading = true;
    const reason = {
      reasoncode: this.formGroup.get('reasoncode').value,
      reasondesc: this.formGroup.get('reasondesc').value
    };
    if (this.action === 'VALIDATE') {
      lastValueFrom(this.exemptionCertificatesService.validate(this.exemption._id, reason)).then((updatedExemption: ExemptionCertificateModel) => {
        this.dialogRef.close(updatedExemption);
      }).catch((res: any) => {
        this.errorMessage = res.error?.message ? res.error.message : 'There was an error';
      }).finally(() => this.loading = false);
    } else {
      lastValueFrom(this.exemptionCertificatesService.invalidate(this.exemption._id, reason)).then((updatedExemption: ExemptionCertificateModel) => {
        this.dialogRef.close(updatedExemption);
      }).catch((res: any) => {
        this.errorMessage = res.error?.message ? res.error.message : 'There was an error';
      }).finally(() => this.loading = false);
    }
  }

}
