import { Component, Input, OnInit } from '@angular/core';

import { GlJournalEntryModel } from '../../models/gl-journal-entry.model';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { GlJournalService } from '../../services/gl-journal.service';

@Component({
  selector: 'app-gl-journal-entry-status-icon',
  templateUrl: './gl-journal-entry-status-icon.component.html'
})
export class GlJournalEntryStatusIconComponent implements OnInit {

  @Input() entry: GlJournalEntryModel;

  statuses: CollectionTabDetails[] = [];
  constructor(private glJournalService: GlJournalService) { }

  ngOnInit(): void {
    this.glJournalService.getStatuses().toPromise().then((statuses) => this.statuses = statuses);
  }

}
