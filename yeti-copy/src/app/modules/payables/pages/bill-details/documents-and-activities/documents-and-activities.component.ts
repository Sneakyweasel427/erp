import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { BillModel } from '../../../models/bill.model';
import { BillDetailsService } from '../bill-details.service';

@Component({
  selector: 'app-bill-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class BillDocumentsAndActivitiesComponent implements OnInit, OnDestroy {

  bill: BillModel;
  billDetailsSubscription: Subscription;

  constructor(private pageService: BillDetailsService) {
  }

  ngOnInit() {
    this.billDetailsSubscription = this.pageService.billDetails.subscribe(bill => this.bill = bill);
  }

  ngOnDestroy() {
    this.billDetailsSubscription.unsubscribe();
  }
}
