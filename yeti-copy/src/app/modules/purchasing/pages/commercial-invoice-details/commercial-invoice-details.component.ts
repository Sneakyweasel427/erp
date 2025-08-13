import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from 'src/app/layout/layout.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { CommercialInvoiceDetailsService } from './commercial-invoice-details.service';
import { CommercialInvoicesService } from '../../services/commercial-invoices.service';

@Component({
  selector: 'app-commercial-invoice-details-page',
  templateUrl: './commercial-invoice-details.component.html'
})
export class CommercialInvoiceDetailsComponent implements OnInit, OnDestroy {

  navLinks: any[] = [
    {
      label: 'Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private ciService: CommercialInvoicesService, private authService: AuthService,
              private pageService: CommercialInvoiceDetailsService, private layoutService: LayoutService) { }

  ngOnInit() {
    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push({
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }

    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Commercial Invoice', link: ['shipments/list'] },  { label: this.route.snapshot.parent.params.id }],
      createButton: this.authService.isAllowed('shipments.methods.create') ? { label: 'New Commercial Invoice', callback: () => this.router.navigate(['/', 'purchasing', 'shipments', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for Commercial Invoices',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'purchasing', 'shipments', 'list'], { queryParams: { search: value } }); } }).bind(this)
      }
    });

    this.ciService.getCommercialInvoice(this.route.snapshot.parent.params.id).toPromise().then((poshipment) => {
      this.pageService.commercialInvoiceDetails.next(poshipment);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.commercialInvoiceDetails.next(null);
  }
}
