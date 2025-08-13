import { Component, Input, OnInit } from '@angular/core';

import { BillModel } from '../../models/bill.model';
import { BillsService } from '../../services/bills.service';

@Component({
  selector: 'app-bill-status-icon',
  templateUrl: './bill-status-icon.component.html'
})
export class BillStatusIconComponent implements OnInit {

  statuses: Observable<any>;

  @Input() bill: BillModel;
  constructor(private billsService: BillsService) { }

  ngOnInit(): void {
    this.statuses = this.billsService.getStatuses();
  }

}
