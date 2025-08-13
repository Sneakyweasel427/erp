import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from '../../../../layout/layout.service';
import { CreditApDetailsService } from './creditap-details.service';
import { CreditApService } from '../../services/creditsap.service';
import { AuthService } from '../../../../core/services';


@Component({
  selector: 'app-creditap-details-page',
  templateUrl: './creditap-details.component.html'
})
export class CreditApDetailsPageComponent implements OnInit, OnDestroy {

  navLinks = [
    {
      label: 'Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private layoutService: LayoutService, private route: ActivatedRoute, private authService: AuthService,
              private creditService: CreditApService, private creditDetailsService: CreditApDetailsService) {}


  ngOnInit() {

    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push({
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }

    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Credit', link: ['creditsap'] },  { label: this.route.snapshot.parent.params.id }],
      createButton: this.authService.isAllowed('creditsap.methods.create') ? { label: 'New Credit AP', callback: () => this.router.navigate(['payables', 'creditsap', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for credits',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'payables', 'creditsap', 'list'], { queryParams: { search: value } }); } }).bind(this)
      }
    });

    this.creditService.getCreditAp(this.route.snapshot.parent.params.id).toPromise().then((credit) => {
      this.creditDetailsService.creditDetails.next(credit);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.creditDetailsService.creditDetails.next(null);
  }

}
