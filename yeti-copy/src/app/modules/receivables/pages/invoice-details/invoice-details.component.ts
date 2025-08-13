import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from '../../../../layout/layout.service';
import { InvoiceDetailsService } from './invoice-details.service';
import { ReceivablesService } from '../../services';
import { InvoiceModel } from '../../models';
import { AuthService } from 'src/app/core/services/auth.service';


@Component({
  selector: 'app-invoice-details-page',
  templateUrl: './invoice-details.component.html'
})
export class InvoiceDetailsComponent implements OnInit, OnDestroy {

  navLinks: any[] = [
    {
      label: 'Invoice Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private layoutService: LayoutService,
              private pageService: InvoiceDetailsService, private receivablesService: ReceivablesService, private authService: AuthService) {
  }

  ngOnInit() {
    if (this.authService.isAllowed('customers.methods.read')) {
      this.navLinks.push(
        {
          label: 'Customer Info',
          path: './customer-info'
        }
      );
    }
    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push( {
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }
    if (this.authService.isAllowed('credits.methods.read')) {
      this.navLinks.push({
        label: 'Credits',
        path: './credits'
      });
    }
    if (this.authService.isAllowed('receipts.methods.read')) {
      this.navLinks.push({
        label: 'Receipts',
        path: './receipts'
      });
    }

    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Invoice', link: ['/receivables/invoices'] },  { label: this.route.snapshot.parent.params.id }],
      createButton: this.authService.isAllowed('invoices.methods.create') ? { label: 'New Invoice', callback: () => this.router.navigate(['/', 'receivables', 'invoices', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for invoices',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'receivables', 'invoices', 'list'], { queryParams: { search: value } }); } }).bind(this)
      },
      // timelinePanel: {
      //   documentId: this.route.snapshot.parent.params.id
      // }
    });

    this.receivablesService.getInvoice(this.route.snapshot.parent.params.id).toPromise().then((invoice: InvoiceModel) => {
      this.pageService.invoiceDetails.next(invoice);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.invoiceDetails.next(null);
  }

}
