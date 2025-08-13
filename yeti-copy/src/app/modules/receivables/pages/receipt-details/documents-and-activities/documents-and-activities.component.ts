import { Component, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ReceiptModel } from '../../../models/receipt.model';
import { ReceiptDetailsService } from '../receipt-details.service';

@Component({
  selector: 'app-receipt-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class ReceiptDocumentsAndActivitiesComponent implements OnInit {

  receipt: ReceiptModel;
  receiptDetailsSubscription: Subscription;

  constructor(private pageService: ReceiptDetailsService) { }

  ngOnInit() {
    this.receiptDetailsSubscription = this.pageService.receiptDetails.subscribe(receipt => {
      this.receipt = receipt;
    });
  }

  ngOnDestroy() {
    this.receiptDetailsSubscription.unsubscribe();
  }


}
