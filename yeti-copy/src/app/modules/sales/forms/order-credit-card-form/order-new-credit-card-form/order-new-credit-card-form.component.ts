import { Component, Inject, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { lastValueFrom } from 'rxjs';

import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CreditCardsService } from '../../../../../shared/services/credit-cards.service';
import { CreditCardModel } from '../../../../../shared/models';

interface ModalData {
  formGroup: UntypedFormGroup;
}
@Component({
  selector: 'app-order-new-credit-card-form',
  templateUrl: './order-new-credit-card-form.component.html'
})
export class OrderNewCreditCardFormComponent implements OnInit {

  formGroup: UntypedFormGroup;
  loading: boolean;
  errorMessage: string;
  constructor(public dialogRef: MatDialogRef<OrderNewCreditCardFormComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private creditCardsService: CreditCardsService) { }

  ngOnInit(): void {
    this.formGroup = this.modalData.formGroup;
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
    const newCC = new CreditCardModel().hydrate(this.formGroup.value);
    lastValueFrom(this.creditCardsService.addNewCreditCard(newCC)).then((res: any) => {
      this.dialogRef.close(res);
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error.message : 'There was an error adding the credit card. Try again or you can add it later.';
    }).finally(() => this.loading = false);
  }

}
