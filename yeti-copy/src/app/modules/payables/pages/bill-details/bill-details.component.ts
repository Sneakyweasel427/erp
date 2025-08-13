import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from '../../../../layout/layout.service';
import { BillsService } from '../../services/bills.service';
import { BillDetailsService } from './bill-details.service';
import { AuthService } from '../../../../core/services';


@Component({
  selector: 'app-bill-details-page',
  templateUrl: './bill-details.component.html'
})
export class BillDetailsPageComponent implements OnInit, OnDestroy {

  navLinks: any[] = [
    {
      label: 'Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private layoutService: LayoutService, private route: ActivatedRoute,
              private billsService: BillsService, private billsDetailsService: BillDetailsService, private  authService: AuthService) {}


  ngOnInit() {
    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push({
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }

    if (this.authService.isAllowed('payments.methods.read')) {
      this.navLinks.push({
        label: 'Payments',
        path: './payments'
      });
    }

    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Bill', link: ['bills'] },  { label: this.route.snapshot.parent.params.id }],
      createButton: this.authService.isAllowed('bills.methods.create') ? { label: 'New Bill', callback: () => this.router.navigate(['/', 'payables', 'bills', 'create']) } : null,
      searchInput: {placeholder: 'Search for bills',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'payables', 'bills', 'list'], { queryParams: { search: value } }); } }).bind(this)
      }
    });

    this.billsService.getBill(this.route.snapshot.parent.params.id).toPromise().then((bill) => {
      this.billsDetailsService.billDetails.next(bill);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }
  ngOnDestroy() {
    this.billsDetailsService.billDetails.next(null);
  }
}
