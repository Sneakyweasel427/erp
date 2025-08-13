import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from '../../../../layout/layout.service';
import { AdjustmentsService } from '../../services';
import { AdjustmentModel } from '../../models';
import { AdjustmentDetailsService } from './adjustment-details.service';
import { AuthService } from '../../../../core/services';

@Component({
  selector: 'app-adjustment-details',
  templateUrl: './adjustment-details.component.html'
})

export class PageAdjustmentDetailsComponent implements OnInit, OnDestroy {

  navLinks = [
    {
      label: 'Adjustment Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private layoutService: LayoutService,
              private pageService: AdjustmentDetailsService, private authService: AuthService, private adjustmentsService: AdjustmentsService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: [{label: 'Adjustments', link: ['/inventory/adjustments']}, {label: this.route.snapshot.parent.params.id}],
      createButton: this.authService.isAllowed('inventory-adjustments.methods.create') ? {label: 'New Adjustment', callback: () => this.router.navigate(['/', 'inventory', 'adjustments', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for Adjustments',
        onSubmit: ((value: string) => {
          if (!!value) { this.router.navigate(['/', 'inventory', 'adjustments', 'list'], { queryParams: { search: value }}); }
        }).bind(this)
      }
    });

    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push({
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }

    this.adjustmentsService.getAdjustment(this.route.snapshot.parent.params.id).toPromise().then((adjustment: AdjustmentModel) => {
      this.pageService.adjustmentDetails.next(adjustment);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.adjustmentDetails.next(null);
  }

}
