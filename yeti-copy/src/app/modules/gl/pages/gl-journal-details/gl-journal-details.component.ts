import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';
import { GlJournalService } from '../../services/gl-journal.service';
import { GlJournalDetailsService } from './gl-journal-details.service';
import { GlJournalEntryModel } from '../../models/gl-journal-entry.model';

@Component({
  selector: 'app-gl-journal-details',
  templateUrl: './gl-journal-details.component.html'
})
export class GlJournalDetailsComponent implements OnInit, OnDestroy {

  navLinks = [{
    label: 'Journal Entry Info',
    path: './info'
  }];

  notFound: boolean;

  constructor(private route: ActivatedRoute, private router: Router, private layoutService: LayoutService, private authService: AuthService,
              private glJournalService: GlJournalService, private pageService: GlJournalDetailsService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: [{label: 'Journal Entry Details', link: ['/gl/journal']} ],
      createButton: this.authService.isAllowed('gljournal.methods.create') ? { label: 'New Journal Entry', callback: () => this.router.navigate(['/', 'gl', 'journal', 'create']) } : null,
      searchInput: {
        placeholder: `Search for Journal Entries`,
        onSubmit: ((value: string) => {
          if (!!value) { this.router.navigate(['/', 'gl', 'journal'], { queryParams: { search: value }}); }
        }).bind(this)
      }
    });
    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push({
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }

    this.glJournalService.getGlJournalEntry(this.route.snapshot.parent.params.id).toPromise().then((entry: GlJournalEntryModel) => {
      this.pageService.entryDetails.next(entry);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.entryDetails.next(null);
  }

}
