import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { CreditModel } from '../../../models';
import { CreditsDetailsService } from '../credit-details.service';

@Component({
  selector: 'app-credit-invoices',
  templateUrl: './invoices.component.html',
})
export class CreditInvoicesComponent implements OnInit, OnDestroy {

  credit: CreditModel;
  creditDetailsSubscription: Subscription;

  constructor(private pageService: CreditsDetailsService) { }

  ngOnInit(): void {
    this.creditDetailsSubscription = this.pageService.creditDetails.subscribe(credit => this.credit = credit);
  }

  ngOnDestroy() {
    this.creditDetailsSubscription.unsubscribe();
  }
}
