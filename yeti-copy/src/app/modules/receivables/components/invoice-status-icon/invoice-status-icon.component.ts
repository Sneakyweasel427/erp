import { Component, Input, OnInit } from '@angular/core';
import { InvoiceModel } from '../../models';
import { ReceivablesService } from '../../services';

@Component({
  selector: 'app-invoice-status-icon',
  templateUrl: './invoice-status-icon.component.html'
})
export class InvoiceStatusIconComponent implements OnInit {

  @Input() invoice: InvoiceModel;

  statuses: Observable<any>;

  constructor(private invoicesService: ReceivablesService) { }

  ngOnInit(): void {
    this.statuses = this.invoicesService.getStatuses();
  }

}
