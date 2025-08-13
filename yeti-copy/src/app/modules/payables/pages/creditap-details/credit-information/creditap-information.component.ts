import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { CreditApDetailsService } from '../creditap-details.service';
import { CreditApModel } from '../../../models/creditsap.model';


@Component({
  selector: 'app-creditap-information',
  templateUrl: './creditap-information.component.html'
})
export class CreditapInformationComponent implements OnInit, OnDestroy {

  credit: CreditApModel;
  creditDetailsSubscription: Subscription;

  constructor(private pageService: CreditApDetailsService) {}

  ngOnInit() {
    this.creditDetailsSubscription = this.pageService.creditDetails.subscribe((credit) => {
      this.credit = credit;
    });
  }

  ngOnDestroy() {
    this.creditDetailsSubscription.unsubscribe();
  }

  paymentsChanged(credit: CreditApModel) {
    this.pageService.creditDetails.next(credit);
  }
}
