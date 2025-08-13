import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';

interface ConfirmActionModalData {
  header: string;
  subHeader: string;
  description: string;
  pattern: string;
  patternLabel: string;
  requireReason: boolean;
}

@Component({
  selector: 'app-confirm-action',
  templateUrl: './confirm-action.component.html',
  styleUrls: ['./confirm-action.component.scss']
})
export class ConfirmActionComponent {

  form: UntypedFormGroup;

  constructor(public dialogRef: MatDialogRef<ConfirmActionComponent>, private fb: UntypedFormBuilder, @Inject(MAT_DIALOG_DATA) public data: ConfirmActionModalData) {
    this.form = this.fb.group({
      action: ['', [Validators.required, Validators.pattern(new RegExp(`^${this.data.pattern}$`, 'i'))]]
    });

    if (this.data.requireReason) {
      this.form.addControl('reason', new UntypedFormControl('', [Validators.required, Validators.minLength(5)]));
    }
  }

  onConfirm(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.form.updateValueAndValidity();
      return;
    }

    const value = (this.data.requireReason) ? this.form.controls.requireReason.value : true;

    this.dialogRef.close(value);
  }
}
