import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { lastValueFrom, Subscription } from 'rxjs';

import { OrdersService } from '../../../services';
import { CreditCardModel } from '../../../../../shared/models/credit-card.model';
import { OrderModel } from '../../../models';
import { CustomersService } from 'src/app/modules/customers/services';
import { OrderFormsService } from '../../../forms/order-forms.service';
import { OPTION_EXISTING_CREDIT_CARD, OPTION_NEW_CREDIT_CARD } from '../../../forms/order-credit-card-form/order-credit-card-form.component';

interface ModalData {
  order: OrderModel;
}

@Component({
  selector: 'app-order-add-credit-card',
  templateUrl: './order-add-credit-card.component.html'
})
export class OrderAddCreditCardComponent implements OnInit {

  loading: boolean;
  errorMessage: string;

  formCreditCard: FormGroup;
  order: OrderModel;
  creditCards: CreditCardModel[];
  options: string[];
  formChangesSubscription: Subscription;

  constructor(public dialogRef: MatDialogRef<OrderAddCreditCardComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private ordersService: OrdersService, private snackBar: MatSnackBar, private customersService: CustomersService,
              private forms: OrderFormsService) { }

  ngOnInit() {
    this.loading = true;
    this.formCreditCard = this.forms.getCreditCardForm();
    this.options = [OPTION_EXISTING_CREDIT_CARD, OPTION_NEW_CREDIT_CARD];
    this.order = this.modalData.order;

    this.formChangesSubscription = this.formCreditCard.get('option').valueChanges.subscribe(() => {
      this.errorMessage = '';
    });

    this.customersService.getCustomerCards(this.order.custno).subscribe((response: CreditCardModel[]) => {
      this.creditCards = response;
      if (this.creditCards.length > 0) {
        this.formCreditCard.get('option').setValue(OPTION_EXISTING_CREDIT_CARD);
      } else {
        this.formCreditCard.get('option').setValue(OPTION_NEW_CREDIT_CARD);
      }
      this.loading = false;
    });
  }

  save() {
    this.formCreditCard.markAllAsTouched();
    if (this.formCreditCard.invalid) {
      if (this.formCreditCard.value.option === OPTION_EXISTING_CREDIT_CARD && this.creditCards.length) {
        this.errorMessage = 'Please select one of the available cards on file.';
      }
      return;
    }

    this.loading = true;

    if (this.formCreditCard.value.option === OPTION_NEW_CREDIT_CARD) {
      const creditCard = new CreditCardModel().hydrate(this.formCreditCard.value.newCreditCard);
      lastValueFrom(this.ordersService.saveOrderCreditCard(this.order._id, creditCard)).then((response) => {
        this.dialogRef.close(response);
        this.snackBar.open('Credit card was successfully saved', null, {
          duration: 3000,
          panelClass: ['bg-success', 'text-white']
        });
      }).catch((err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'There was an error saving the credit card';
      });
    }

    if (this.formCreditCard.value.option === OPTION_EXISTING_CREDIT_CARD) {
      lastValueFrom(this.ordersService.addCcToOrder(this.order._id, this.formCreditCard.value.existingCreditCardId)).then((response) => {
        this.dialogRef.close(response);
        this.snackBar.open('Credit card was successfully saved', null, {
          duration: 3000,
          panelClass: ['bg-success', 'text-white']
        });
      }).catch((err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'There was an error saving the credit card';
      });
    }
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
