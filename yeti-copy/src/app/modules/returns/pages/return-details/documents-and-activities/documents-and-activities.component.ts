import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { ReturnModel } from '../../../models/return.model';

import { ReturnDetailsService } from '../return-details.service';


@Component({
  selector: 'app-return-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class ReturnDocumentsAndActivitiesComponent implements OnInit, OnDestroy {

  rma: ReturnModel;
  rmaDetailsSubscription: Subscription;

  constructor(private pageService: ReturnDetailsService) { }

  ngOnInit() {
    this.rmaDetailsSubscription = this.pageService.rmaDetails.subscribe(rma => this.rma = rma);
  }

  ngOnDestroy() {
    this.rmaDetailsSubscription.unsubscribe();
  }

}
