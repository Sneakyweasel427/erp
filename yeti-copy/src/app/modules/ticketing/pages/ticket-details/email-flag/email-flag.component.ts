import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { UntypedFormBuilder, Validators } from '@angular/forms';

interface ComponentData {
  title: string;
  email: string;
  canArchive: string;
}

@Component({
  selector: 'app-email-flag',
  templateUrl: './email-flag.component.html',
  styleUrls: ['./email-flag.component.scss']
})
export class EmailFlagComponent {
  
  form: FormGroup;

  constructor(public dialogRef: MatDialogRef<EmailFlagComponent>, @Inject(MAT_DIALOG_DATA) public data: ComponentData, private fb: UntypedFormBuilder) {
    this.form = this.fb.group({
      only: [null, Validators.required],
      reason: [''],
      archiveTicket: [true]
    });
  }
}
