import { Component, Input, OnInit } from '@angular/core';

import { LeadModel } from '../../models/lead.model';
import { LeadsService } from '../../services/leads.service';

@Component({
  selector: 'app-lead-status-icon',
  templateUrl: './lead-status-icon.component.html'
})
export class LeadStatusIconComponent implements OnInit {

  @Input() lead: LeadModel;

  statuses: Observable<any>;

  constructor(private leadsService: LeadsService) { }

  ngOnInit(): void {
    this.statuses = this.leadsService.getStatuses();
  }

}
