import { Component, Input, OnInit } from '@angular/core';

import { RequisitionModel } from '../../models/requisition.model';
import { RequisitionsService } from '../../services/requisitions.service';

@Component({
  selector: 'app-requisition-status-icon',
  templateUrl: './requisition-status-icon.component.html'
})
export class RequisitionStatusIconComponent implements OnInit {

  @Input() requisition: RequisitionModel;

  statuses: Observable<any>;

  constructor(private requisitionService: RequisitionsService) {
    this.statuses = this.requisitionService.getStatuses();
  }

  ngOnInit(): void { }

}
