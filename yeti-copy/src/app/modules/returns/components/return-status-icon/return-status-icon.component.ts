import { Component, Input, OnInit } from '@angular/core';

import { ReturnModel } from '../../models/return.model';
import { ReturnsService } from '../../services/returns.service';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';

@Component({
  selector: 'app-return-status-icon',
  templateUrl: './return-status-icon.component.html'
})
export class ReturnStatusIconComponent implements OnInit {

  @Input() rma: ReturnModel;

  statuses: CollectionTabDetails[] = [];

  constructor(private returnsService: ReturnsService) { }

  ngOnInit(): void {
    this.returnsService.getStatuses().toPromise().then((statuses) => this.statuses = statuses);
  }

}
