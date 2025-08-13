import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { GlJournalEntryModel } from '../../../models/gl-journal-entry.model';
import { GlJournalDetailsService } from '../gl-journal-details.service';

@Component({
  selector: 'app-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class DocumentsAndActivitiesComponent implements OnInit, OnDestroy {

  entry: GlJournalEntryModel;
  entryDetailsSubscription: Subscription;

  constructor(private pageService: GlJournalDetailsService) { }

  ngOnInit() {
    this.entryDetailsSubscription = this.pageService.entryDetails.subscribe(entry => this.entry = entry);
  }

  ngOnDestroy() {
    this.entryDetailsSubscription.unsubscribe();
  }

}
