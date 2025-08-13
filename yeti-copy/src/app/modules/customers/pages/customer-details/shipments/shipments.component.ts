import {Component, OnDestroy, OnInit} from '@angular/core';
import {CustomerModel} from '../../../models';
import {Subscription} from 'rxjs';
import {CustomerDetailsService} from '../customer-details.service';
import {AuthService} from '../../../../../core/services';

@Component({
  selector: 'app-customer-shipments',
  templateUrl: './shipments.component.html'
})
export class CustomerShipmentsComponent implements OnInit, OnDestroy {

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
