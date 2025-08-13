import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { BatchItemModel } from '../../../models/batch.model';
import { ProductionBatchDetailsService } from '../production-batch-details.service';


@Component({
  selector: 'app-ci-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class DocumentsActivitiesComponent implements OnInit, OnDestroy {

  productionBatch: BatchItemModel;
  productionBatchDetailsSubscription: Subscription;

  constructor(private pageService: ProductionBatchDetailsService) { }

  ngOnInit() {
    this.productionBatchDetailsSubscription = this.pageService.productionBatchDetails.subscribe(batch => this.productionBatch = batch);
  }

  ngOnDestroy() {
    this.productionBatchDetailsSubscription.unsubscribe();
  }
}
