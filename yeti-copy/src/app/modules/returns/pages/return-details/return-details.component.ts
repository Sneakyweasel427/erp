import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router} from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';
import { ReturnsService } from '../../services/returns.service';
import { ReturnDetailsService } from './return-details.service';

import { ReturnModel } from '../../models/return.model';


@Component({
  selector: 'app-return-details',
  templateUrl: './return-details.component.html'
})
export class ReturnDetailsComponent implements OnInit, OnDestroy {

  navLinks = [
    {
      label: 'Return Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private layoutService: LayoutService,
              private pageService: ReturnDetailsService, private authService: AuthService, private rmasService: ReturnsService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: [{label: 'Returns', link: ['/returns']}, {label: this.route.snapshot.parent.params.id}],
      createButton: this.authService.isAllowed('returns.methods.create') ? { label: 'New Return', callback: () => this.router.navigate(['/', 'returns', 'create']) } : null,
      searchInput: {
        placeholder: `Search for Returns`,
        onSubmit: ((value: string) => {
          if (!!value) { this.router.navigate(['/', 'returns', 'list'], { queryParams: { search: value }}); }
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

    this.rmasService.getRma(this.route.snapshot.parent.params.id).toPromise().then((rma: ReturnModel) => {
      this.pageService.rmaDetails.next(rma);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.rmaDetails.next(null);
  }

}
