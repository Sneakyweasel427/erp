import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { CreditApModel } from '../../../models/creditsap.model';
import { CreditApDetailsService } from '../creditap-details.service';



@Component({
  selector: 'app-creditap-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class CreditApDocumentsAndActivitiesComponent implements OnInit, OnDestroy {

  credit: CreditApModel;
  creditDetailsSubscription: Subscription;

  constructor(private pageService: CreditApDetailsService) {
  }

  ngOnInit() {
    this.creditDetailsSubscription = this.pageService.creditDetails.subscribe(credit => this.credit = credit);
  }

  ngOnDestroy() {
    this.creditDetailsSubscription.unsubscribe();
  }
}
