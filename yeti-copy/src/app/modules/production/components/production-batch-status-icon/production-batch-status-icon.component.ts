import { Component, Input, OnInit } from '@angular/core';

import { BatchModel } from '../../models/batch.model';
import { BatchesService } from '../../services/batches.service';

@Component({
  selector: 'app-batch-status-icon',
  templateUrl: './production-batch-status-icon.component.html'
})
export class BatchStatusIconComponent implements OnInit {

  @Input() batch: BatchModel;

  statuses: Observable<any>;

  constructor(private batchService: BatchesService) { }

  ngOnInit(): void {
    this.statuses = this.batchService.getStatuses();
  }

}
