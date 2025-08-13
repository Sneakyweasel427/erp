import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { BillModel } from '../../../models/bill.model';
import { BillDetailsService } from '../bill-details.service';

@Component({
  selector: 'app-bill-information',
  templateUrl: './bill-information.component.html'
})
export class BillInformationComponent implements OnInit, OnDestroy {

  bill: BillModel;
  billDetailsSubscription: Subscription;

  constructor(private pageService: BillDetailsService) {}

  ngOnInit() {
    this.billDetailsSubscription = this.pageService.billDetails.subscribe((bill: BillModel) => {
      this.bill = bill;
    });
  }

  ngOnDestroy() {
    this.billDetailsSubscription.unsubscribe();
  }

  billsChanged(bill: BillModel) {
    this.pageService.billDetails.next(bill);
  }
}
