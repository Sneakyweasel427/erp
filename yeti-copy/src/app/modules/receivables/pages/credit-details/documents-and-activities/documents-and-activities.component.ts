import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { CreditModel } from '../../../models';
import { CreditsDetailsService } from '../credit-details.service';

@Component({
  selector: 'app-creditar-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class CreditArDocumentsAndActivitiesComponent implements OnInit, OnDestroy {

  credit: CreditModel;
  creditDetailsSubscription: Subscription;

  constructor(private pageService: CreditsDetailsService) { }

  ngOnInit() {
    this.creditDetailsSubscription = this.pageService.creditDetails.subscribe(credit => {
      this.credit = credit;
    });

  }

  ngOnDestroy() {
    this.creditDetailsSubscription.unsubscribe();
  }

}
