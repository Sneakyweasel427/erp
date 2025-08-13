import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { LayoutService } from 'src/app/layout/layout.service';
import { ClaimDetailsService } from './claim-details.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { ClaimsService } from '../../services/claim.service';
import { ClaimModel } from '../../models/claim.model';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-claim-details-page',
  templateUrl: './claim-details.component.html'
})
export class ClaimDetailsComponent implements OnInit, OnDestroy {

  navLinks = [
    {
      label: 'Claim Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private layoutService: LayoutService, private pageService: ClaimDetailsService,
              private authService: AuthService, private claimsService: ClaimsService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: [{label: 'Claim', link: ['/claims']}, {label: this.route.snapshot.parent.params.id}],
      createButton: this.authService.isAllowed('claims.methods.create') ? { label: 'New Claim', callback: () => this.router.navigate(['/', 'claims', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for claims',
        onSubmit: ((value: string) => {
          if (!!value) { this.router.navigate(['/', 'claims', 'list'], { queryParams: { search: value }}); }
        }).bind(this)
      }
    });

    if (this.authService.isAllowed('customers.methods.read')) {
      this.navLinks.push({
        label: 'Customer Info',
        path: './customer'
      });
    }
    if (this.authService.isAllowed('invoices.methods.read')) {
      this.navLinks.push({
        label: 'Invoice Details',
        path: './invoice'
      });
    }
    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push({
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }

    this.claimsService.getClaim(this.route.snapshot.parent.params.id).toPromise().then((claim: ClaimModel) => {
      this.pageService.claimDetails.next(claim);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.claimDetails.next(null);
  }
}
