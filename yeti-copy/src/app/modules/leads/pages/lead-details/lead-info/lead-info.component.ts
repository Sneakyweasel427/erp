import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { LeadModel } from '../../../models/lead.model';
import { LeadDetailsService } from '../lead-details.service';

@Component({
  selector: 'app-lead-info',
  templateUrl: './lead-info.component.html',
  styleUrls: ['./lead-info.component.scss']
})
export class LeadInfoComponent implements OnInit, OnDestroy {

  lead: LeadModel;
  leadDetailsSubscription: Subscription;

  constructor(private pageService: LeadDetailsService, private router: Router) {}

  ngOnInit(): void {
    this.leadDetailsSubscription = this.pageService.leadDetails.subscribe((lead: LeadModel) => {
      this.lead = lead;
    });
  }

  ngOnDestroy() {
    this.leadDetailsSubscription.unsubscribe();
  }

  onUpdate(lead: LeadModel) {
    this.pageService.leadDetails.next(lead);
  }

  onDelete() {
    this.router.navigate([`leads`], {});
  }
}
