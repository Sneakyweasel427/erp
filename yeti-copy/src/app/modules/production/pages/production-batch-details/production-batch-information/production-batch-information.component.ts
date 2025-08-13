import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { BatchModel } from '../../../models/batch.model';
import { ProductionBatchDetailsService } from '../production-batch-details.service';


@Component({
  selector: 'app-production-batch-information',
  templateUrl: './production-batch-information.component.html'
})
export class ProductionBatchInformationComponent implements OnInit, OnDestroy {

  productionBatch: BatchModel;
  productionBtchDetailsSubscription: Subscription;

  constructor(private pageService: ProductionBatchDetailsService) { }

  ngOnInit() {
    this.productionBtchDetailsSubscription = this.pageService.productionBatchDetails.subscribe((batch) => {
      this.productionBatch = batch;
    });
  }

  ngOnDestroy() {
    this.productionBtchDetailsSubscription.unsubscribe();
  }

  onChange(batch: BatchModel) {
    this.pageService.productionBatchDetails.next(batch);
  }
}
