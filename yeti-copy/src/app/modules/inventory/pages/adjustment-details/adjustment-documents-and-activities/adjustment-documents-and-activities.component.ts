import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { AdjustmentModel } from '../../../models';
import { AdjustmentDetailsService } from '../adjustment-details.service';

@Component({
  selector: 'app-adjustment-documents-and-activities',
  templateUrl: './adjustment-documents-and-activities.component.html'
})
export class AdjustmentDocumentsAndActivitiesComponent implements OnInit, OnDestroy {

  adjustment: AdjustmentModel;
  adjustmentDetailsSubscription: Subscription;

  constructor(private pageService: AdjustmentDetailsService) { }

  ngOnInit() {
    this.adjustmentDetailsSubscription = this.pageService.adjustmentDetails.subscribe(adjustment => this.adjustment = adjustment);
  }

  ngOnDestroy() {
    this.adjustmentDetailsSubscription.unsubscribe();
  }

}
