import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { CreditModel } from '../../../models';
import { CreditsDetailsService } from '../credit-details.service';

@Component({
  selector: 'app-credit-information',
  templateUrl: './credit-information.component.html',
  styleUrls: ['./credit-information.component.scss']
})
export class CreditInformationComponent implements OnInit, OnDestroy {

  credit: CreditModel;
  creditDetailsSubscription: Subscription;

  constructor(private pageService: CreditsDetailsService) { }

  ngOnInit() {
    this.creditDetailsSubscription = this.pageService.creditDetails.subscribe((credit: CreditModel) => {
      this.credit = credit;
    });
  }

  ngOnDestroy() {
    this.creditDetailsSubscription.unsubscribe();
  }

  creditChanged(credit: CreditModel) {
    this.pageService.creditDetails.next(credit);
  }
}
