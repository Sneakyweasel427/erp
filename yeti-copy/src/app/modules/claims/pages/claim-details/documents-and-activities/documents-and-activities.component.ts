import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { ClaimDetailsService } from '../claim-details.service';
import { ClaimModel } from '../../../models/claim.model';

@Component({
  selector: 'app-claim-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class ClaimDocumentsAndActivitiesComponent implements OnInit, OnDestroy {

  claim: ClaimModel;
  claimDetailsSubscription: Subscription;

  constructor(private pageService: ClaimDetailsService) { }

  ngOnInit() {
    this.claimDetailsSubscription = this.pageService.claimDetails.subscribe(claim => this.claim = claim);
  }

  ngOnDestroy() {
    this.claimDetailsSubscription.unsubscribe();
  }

}
