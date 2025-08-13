import { Component, Input, OnInit } from '@angular/core';

import { CustomerModel } from '../../models';
import { CustomersService } from '../../services';

@Component({
  selector: 'app-customer-status-icon',
  templateUrl: './customer-status-icon.component.html'
})
export class CustomerStatusIconComponent implements OnInit {

  @Input() customer: CustomerModel;

  statuses: Observable<any>;

  constructor(private customersService: CustomersService) { }

  ngOnInit(): void {
    this.statuses = this.customersService.getStatuses();
  }

}
