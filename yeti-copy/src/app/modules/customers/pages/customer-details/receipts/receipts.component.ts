import {Component, OnDestroy, OnInit} from '@angular/core';
import {CustomerModel} from '../../../models';
import {Subscription} from 'rxjs';
import {CustomerDetailsService} from '../customer-details.service';
import {AuthService} from '../../../../../core/services';

@Component({
  selector: 'app-customer-receipts',
  templateUrl: './receipts.component.html'
})
export class CustomerReceiptsComponent implements OnInit, OnDestroy {

  customer: CustomerModel;
  customerDetailsSubscription: Subscription;
  constructor(private pageService: CustomerDetailsService, public authService: AuthService) { }

  ngOnInit(): void {
    this.customerDetailsSubscription = this.pageService.customerDetails.subscribe(customer => this.customer = customer);
  }

  ngOnDestroy() {
    this.customerDetailsSubscription.unsubscribe();
  }

}
