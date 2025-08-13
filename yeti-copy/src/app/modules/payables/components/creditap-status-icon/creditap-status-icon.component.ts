import { Component, Input, OnInit } from '@angular/core';

import { CreditApModel } from '../../models/creditsap.model';
import { CreditApService } from '../../services/creditsap.service';

@Component({
  selector: 'app-creditap-status-icon',
  templateUrl: './creditap-status-icon.component.html'
})
export class CreditApStatusIconComponent implements OnInit {

  statuses: Observable<any>;

  @Input() credit: CreditApModel;

  constructor(private creditsService: CreditApService) { }

  ngOnInit(): void {
    this.statuses = this.creditsService.getStatuses();
  }
}
