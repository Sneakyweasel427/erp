import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { LeadModel } from '../../../models/lead.model';
import { LeadDetailsService } from '../lead-details.service';

@Component({
  selector: 'app-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class DocumentsAndActivitiesComponent implements OnInit, OnDestroy {

  lead: LeadModel;
  leadDetailsSubscription: Subscription;

  constructor(private pageService: LeadDetailsService) { }

  ngOnInit(): void {
    this.leadDetailsSubscription = this.pageService.leadDetails.subscribe(lead => this.lead = lead);
  }

  ngOnDestroy() {
    this.leadDetailsSubscription.unsubscribe();
  }
}
