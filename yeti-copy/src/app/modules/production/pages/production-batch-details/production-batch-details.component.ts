import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from 'src/app/layout/layout.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { ProductionBatchDetailsService } from './production-batch-details.service';
import { BatchesService } from '../../services/batches.service';

@Component({
  selector: 'app-production-batch-details-page',
  templateUrl: './production-batch-details.component.html'
})
export class ProductionBatchDetailsComponent implements OnInit, OnDestroy {

  navLinks: any[] = [
    {
      label: 'Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private batchesService: BatchesService, private authService: AuthService,
              private pageService: ProductionBatchDetailsService, private layoutService: LayoutService) { }

  ngOnInit() {
    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push({
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }

    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Production Batches', link: ['/production/batches'] },  { label: this.route.snapshot.parent.params.id }],
      createButton: null,
      searchInput: {
        placeholder: 'Search for Production Batches',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'production', 'batches'], { queryParams: { search: value } }); } }).bind(this)
      }
    });

    this.batchesService.getBatch(this.route.snapshot.parent.params.id).toPromise().then((batch) => {
      this.pageService.productionBatchDetails.next(batch);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.productionBatchDetails.next(null);
  }
}
