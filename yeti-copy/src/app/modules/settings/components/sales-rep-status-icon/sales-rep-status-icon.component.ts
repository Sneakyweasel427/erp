import { Component, Input, OnInit } from '@angular/core';

import { SalesRepModel } from '../../models/sales-rep.model';
import { SalesRepsService } from '../../services/sales-reps.service';

@Component({
  selector: 'app-sales-rep-status-icon',
  templateUrl: './sales-rep-status-icon.component.html'
})
export class SalesRepStatusIconComponent implements OnInit {

  @Input() salesRep: SalesRepModel;

  statuses: Observable<any>;

  constructor(private salesRepsService: SalesRepsService) { }

  ngOnInit(): void {
    this.statuses = this.salesRepsService.getStatuses();
  }

}
