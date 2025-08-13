import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from '../../../../layout/layout.service';
import { PaymentApDetailsService } from './paymentap-details.service';
import { PaymentApService } from '../../services/paymentsap.service';
import { AuthService } from '../../../../core/services';

@Component({
  selector: 'app-paymentap-details-page',
  templateUrl: './paymentap-details.component.html'
})
export class PaymentApDetailsPageComponent implements OnInit, OnDestroy {

  navLinks = [
    {
      label: 'Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private layoutService: LayoutService, private route: ActivatedRoute, private authService: AuthService,
              private paymentsService: PaymentApService, private paymentDetailsService: PaymentApDetailsService) {}


  ngOnInit() {
    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push({
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }

    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Payment', link: ['payments'] },  { label: this.route.snapshot.parent.params.id }],
      createButton: this.authService.isAllowed('payments.methods.create') ? {
        label: 'New Payment AP',
        callback: () => this.router.navigate(['/', 'payables', 'payments', 'create'])
      } : null,
      searchInput: {
        placeholder: 'Search for payments',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'payables', 'payments', 'list'], { queryParams: { search: value } }); } }).bind(this)
      }
    });

    this.paymentsService.getPayment(this.route.snapshot.parent.params.id).toPromise().then((payment) => {
      this.paymentDetailsService.paymentDetails.next(payment);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }
  ngOnDestroy() {
    this.paymentDetailsService.paymentDetails.next(null);
  }
}
