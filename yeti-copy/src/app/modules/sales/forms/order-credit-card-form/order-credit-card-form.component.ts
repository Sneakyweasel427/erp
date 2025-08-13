import { Component, Input, OnInit } from '@angular/core';
import { Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { lastValueFrom } from 'rxjs';

import { CreditCardModel } from '../../../../shared/models';
import { OrderNewCreditCardFormComponent } from './order-new-credit-card-form/order-new-credit-card-form.component';

export const OPTION_NEW_CREDIT_CARD = 'NEW';
export const OPTION_EXISTING_CREDIT_CARD = 'EXISTING';
export const OPTION_NO_CREDIT_CARD = 'NOCC';

@Component({
    selector: 'app-order-credit-card-form',
    templateUrl: './order-credit-card-form.component.html',
    styleUrls: ['./order-credit-card-form.component.scss']
})
export class OrderCreditCardFormComponent implements OnInit {

    NEW_CREDIT_CARD = OPTION_NEW_CREDIT_CARD;
    EXISTING_CREDIT_CARD = OPTION_EXISTING_CREDIT_CARD;
    NO_CREDIT_CARD = OPTION_NO_CREDIT_CARD;

    @Input() options = [OPTION_NEW_CREDIT_CARD, OPTION_EXISTING_CREDIT_CARD, OPTION_NO_CREDIT_CARD];
    @Input() formGroup: FormGroup;
    @Input() creditCards: CreditCardModel[];

    newCreditCard: CreditCardModel;

    constructor(private dialog: MatDialog) { }

    ngOnInit(): void {
        this.updateFormValueAndValidity();

        this.formGroup.get('option').valueChanges.subscribe(() => {
            this.updateFormValueAndValidity();
        });
    }

    private updateFormValueAndValidity() {
        if (this.formGroup.get('option').value === this.EXISTING_CREDIT_CARD) {
            this.formGroup.get('existingCreditCardId').setValidators(Validators.required);
            this.formGroup.get('existingCreditCardId').setValue('');
            this.formGroup.get('existingCreditCardId').updateValueAndValidity();
        } else {
            this.formGroup.get('existingCreditCardId').clearValidators();
            this.formGroup.get('existingCreditCardId').setValue('');
            this.formGroup.get('existingCreditCardId').updateValueAndValidity();
        }

        if (this.formGroup.get('option').value === this.NEW_CREDIT_CARD) {
            this.formGroup.get('newCreditCard').enable();
            this.formGroup.get('newCreditCard').reset();
            this.onAddNewCCSelected();
        } else {
            this.formGroup.get('newCreditCard').disable();
        }
    }

    onAddNewCCSelected() {
      const dialogRef = this.dialog.open(OrderNewCreditCardFormComponent, {
        disableClose: true,
        panelClass: ['dialog-size-medium'],
        data: {
          formGroup: this.formGroup.get('newCreditCard')
        }
      });

      lastValueFrom(dialogRef.afterClosed()).then((data: any) => {
        if (data) {
          this.formGroup.get('newCreditCard.internalref').setValue(data._id);
          this.newCreditCard = data;
        } else {
          if (this.options.includes(OPTION_NO_CREDIT_CARD)) {
            this.formGroup.get('option').setValue(OPTION_NO_CREDIT_CARD);
          } else {
            this.formGroup.get('option').setValue(OPTION_EXISTING_CREDIT_CARD);
          }
        }
      });
    }
}
