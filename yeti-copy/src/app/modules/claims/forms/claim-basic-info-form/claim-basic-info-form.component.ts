import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, map, of } from 'rxjs';

import { InvoiceModel } from 'src/app/modules/receivables/models';
import { ReceivablesService } from 'src/app/modules/receivables/services';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { ClaimModel } from '../../models/claim.model';

@Component({
  selector: 'app-claim-basic-info-form',
  templateUrl: './claim-basic-info-form.component.html'
})
export class ClaimBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ClaimModel>>;
  @Input() types: string[];

  constructor() { }

  ngOnInit(): void { }
}
