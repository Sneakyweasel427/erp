import { Component, Input, OnInit } from '@angular/core';

import { TransferModel } from '../../models';
import { TransfersService } from '../../services';

@Component({
  selector: 'app-transfers-status-icon',
  templateUrl: './transfers-status-icon.component.html'
})
export class TransfersStatusIconComponent implements OnInit {

  @Input() transfer: TransferModel;

  statuses: Observable<any>;

  constructor(private transfersService: TransfersService) { }

  ngOnInit(): void {
    this.statuses = this.transfersService.getStatuses();
  }

}
