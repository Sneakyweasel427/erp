import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { PaymentApModel } from '../../../models/paymentap.model';
import { PaymentApDetailsService } from '../paymentap-details.service';


@Component({
  selector: 'app-paymentap-information',
  templateUrl: './paymentap-information.component.html'
})
export class PaymentApInformationComponent implements OnInit, OnDestroy {

  payment: PaymentApModel;
  paymentDetailsSubscription: Subscription;

  constructor(private pageService: PaymentApDetailsService) {}

  ngOnInit() {
    this.paymentDetailsSubscription = this.pageService.paymentDetails.subscribe((payment) => {
      this.payment = payment;
    });
  }

  ngOnDestroy() {
    this.paymentDetailsSubscription.unsubscribe();
  }

  paymentsChanged(payment: PaymentApModel) {
    this.pageService.paymentDetails.next(payment);
  }
}
