import { Component, Input, OnInit } from '@angular/core';

import { CommercialInvoiceModel } from '../../models/commercial-invoice.model';
import { CommercialInvoicesService } from '../../services/commercial-invoices.service';

@Component({
  selector: 'app-commercial-invoice-status-icon',
  templateUrl: './commercial-invoice-status-icon.component.html'
})
export class CommercialInvoiceStatusIconComponent implements OnInit {

  @Input() commercialInvoice: CommercialInvoiceModel;

  statuses: Observable<any>;

  constructor(private commercialInvoicesService: CommercialInvoicesService) {
    this.statuses = this.commercialInvoicesService.getStatuses();
  }

  ngOnInit(): void { }
}
