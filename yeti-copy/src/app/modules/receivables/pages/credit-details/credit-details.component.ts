import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';

import { LayoutService } from '../../../../layout/layout.service';
import { CreditsDetailsService } from './credit-details.service';
import { CreditsService } from '../../services';
import { CreditModel } from '../../models';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-credit-details-page',
  templateUrl: './credit-details.component.html',
  styleUrls: ['./credit-details.component.scss']
})
export class CreditDetailsComponent implements OnInit, OnDestroy {
  navLinks: any[] = [
    {
      label: 'Credit Info',
      path: './info'
    }
    // {
    //   label: 'Receipts',
    //   path: './receipts'
    // }
  ];

  notFound: boolean;
  constructor(private router: Router, private route: ActivatedRoute, private layoutService: LayoutService, private pageService: CreditsDetailsService, private creditsService: CreditsService,
              private authService: AuthService) { }

  ngOnInit() {
    if (this.authService.isAllowed('customers.methods.read')) {
      this.navLinks.push({
        label: 'Customer Info',
        path: './customer-info'
      });
    }
    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push( {
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }
    if (this.authService.isAllowed('credits.methods.read')) {
      this.navLinks.push( {
        label: 'Receipts',
        path: './receipts'
      });
    }
    // if (this.authService.isAllowed('invoices.methods.read')) {
    //   this.navLinks.push( {
    //     label: 'Invoices',
    //     path: './invoices'
    //   });
    // }

    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Credit', link: ['/receivables/credits'] }, { label: this.route.snapshot.parent.params.id }],
      createButton: this.authService.isAllowed('credits.methods.create') ? { label: 'New Credit', callback: () => this.router.navigate(['/', 'receivables', 'credits', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for credits',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'receivables', 'credits', 'list'], { queryParams: { search: value } }); } }).bind(this)
      },
      // timelinePanel: {
      //   documentId: this.route.snapshot.parent.params.id
      // }
    });

    this.creditsService.getCredit(this.route.snapshot.parent.params.id).toPromise().then((credit: CreditModel) => {
      this.pageService.creditDetails.next(credit);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.creditDetails.next(null);
  }

}
