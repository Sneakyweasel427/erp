import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { RequisitionModel } from '../../../models/requisition.model';
import { RequisitionDetailsService } from '../requisition-details.service';


@Component({
  selector: 'app-eta-information',
  templateUrl: './requisition-information.component.html'
})
export class RequisitionInformationComponent implements OnInit, OnDestroy {

  requisition: RequisitionModel;
  requisitionDetailsSubscription: Subscription;

  constructor(private pageService: RequisitionDetailsService) { }

  ngOnInit() {
    this.requisitionDetailsSubscription = this.pageService.requisitionDetails.subscribe((requisition) => {
      this.requisition = requisition;
    });
  }

  ngOnDestroy() {
    this.requisitionDetailsSubscription.unsubscribe();
  }

  requisitionChanged(requisition: RequisitionModel) {
    this.pageService.requisitionDetails.next(requisition);
  }
}
