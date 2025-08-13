import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

import { CustomerModel } from 'src/app/modules/customers/models';
import { CustomersService } from 'src/app/modules/customers/services';
import { LeadModel } from '../../../models/lead.model';
import { LeadDetailsService } from '../lead-details.service';

@Component({
  selector: 'app-lead-customer',
  templateUrl: './customer-info.component.html'
})
export class CustomerInfoComponent implements OnInit {

  customer: CustomerModel;
  notFound: boolean;

  constructor(private pageService: LeadDetailsService, private customersService: CustomersService) { }

  ngOnInit(): void {
    this.pageService.leadDetails.subscribe((lead: LeadModel) => {
      if (lead && !!lead.custno) {
        this.customersService.getCustomer(lead.custno).toPromise().then((customer: CustomerModel) => {
          this.customer = customer;
        }).catch((e)=>{
          if (e instanceof HttpErrorResponse && e.status === 404) {
            this.notFound = true;
          }
        });
      }
    });
  }

}
