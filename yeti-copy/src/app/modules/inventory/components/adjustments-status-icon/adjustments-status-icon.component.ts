import {Component, Input, OnInit} from '@angular/core';

import { AdjustmentModel } from '../../models';
import { AdjustmentsService } from '../../services';

@Component({
  selector: 'app-adjustments-status-icon',
  templateUrl: './adjustments-status-icon.component.html'
})
export class AdjustmentsStatusIconComponent implements OnInit {

  @Input() adjustment: AdjustmentModel;

  statuses: Observable<any>;

  constructor(private adjustmentsService: AdjustmentsService) { }

  ngOnInit(): void {
    this.statuses = this.adjustmentsService.getStatuses();
  }

}
