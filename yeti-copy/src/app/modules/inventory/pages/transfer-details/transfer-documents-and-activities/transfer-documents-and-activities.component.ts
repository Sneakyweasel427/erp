import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { TransferModel } from '../../../models';
import { TransferDetailsService } from '../transfer-details.service';

@Component({
  selector: 'app-transfer-documents-and-activities',
  templateUrl: './transfer-documents-and-activities.component.html'
})
export class TransferDocumentsAndActivitiesComponent implements OnInit, OnDestroy {

  transfer: TransferModel;
  transferDetailsSubscription: Subscription;

  constructor(private pageService: TransferDetailsService) { }

  ngOnInit() {
    this.transferDetailsSubscription = this.pageService.transferDetails.subscribe(transfer => this.transfer = transfer);
  }

  ngOnDestroy() {
    this.transferDetailsSubscription.unsubscribe();
  }

}
