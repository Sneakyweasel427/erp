import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';

import { LeadModel } from '../../models/lead.model';
import { LeadsService } from '../../services/leads.service';
import { LeadDetailsService } from './lead-details.service';
import { LayoutService } from 'src/app/layout/layout.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { RESOURCE_TYPE } from 'src/app/layout/components/timeline/timeline.component';

@Component({
  selector: 'app-lead-details-page',
  templateUrl: './lead-details.component.html'
})
export class LeadDetailsComponent implements OnInit, OnDestroy {

  customerInfoTab = {
    label: 'Customer Info',
    path: './customer',
    hidden: true
  };

  navLinks = [{
    label: 'Lead Info',
    path: './info'
  }];

  leadSubscription: Subscription;
  notFound: boolean;

  constructor(private route: ActivatedRoute, private router: Router, private leadsService: LeadsService, private pageService: LeadDetailsService, private layoutService: LayoutService, private authService: AuthService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Lead', link: ['/customers'] },  { label: '...' }],
      createButton: this.authService.isAllowed('leads.methods.create') ? { label: 'New Lead', callback: () => this.router.navigate(['/', 'leads', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for leads',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'leads', 'list'], { queryParams: { search: value } }); } }).bind(this)
      },
      timelinePanel: {
        resource: RESOURCE_TYPE.LEAD,
        id: this.route.snapshot.parent.params.id
      }
    });

    if (this.authService.isAllowed('customers.methods.read')) {
        this.navLinks.push(this.customerInfoTab);
    }

    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push({
        label: 'Documents & Activities',
          path: './documents-and-activities'
      });
    }

    this.leadsService.getLead(this.route.snapshot.parent.params.id).toPromise().then((lead: LeadModel) => {
      this.pageService.leadDetails.next(lead);
      this.layoutService.setPageTitle([{ label: 'Lead', link: ['/leads'] }, { label: `${lead.firstname} ${lead.lastname}` }]);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });

    this.leadSubscription = this.pageService.leadDetails.subscribe((lead: LeadModel) => {
      this.customerInfoTab.hidden = !lead || !lead.custno.trim();
    });
  }

  ngOnDestroy() {
    this.pageService.leadDetails.next(null);
    this.leadSubscription.unsubscribe();
  }
}
