// tslint:disable: no-input-rename
// tslint:disable: no-output-rename

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import {CollectionFilterDetails, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE} from '../../../../shared/components/collection/filters/filters.component';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { GlJournalEntryModel } from '../../models/gl-journal-entry.model';
import { AuthService } from '../../../../core/services';
import { GlJournalService } from '../../services/gl-journal.service';
import { GlJournalDetailsPreviewComponent } from './journal-details-preview/journal-details-preview.component';

@Component({
  selector: 'app-gl-journal-collection',
  templateUrl: './gl-journal-collection.component.html',
  styleUrls: ['./gl-journal-collection.component.scss']
})
export class GlJournalCollectionComponent implements OnInit, OnDestroy {

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() hideSearch: boolean;

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  collection: CollectionHandler<GlJournalEntryModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];

  // Dependencies
  sourceDocs: any[];

  currentFilter: string;
  currentSearch: string;
  isReady: boolean;
  loading: boolean;
  tableColumns: string[] = ['status', 'date', 'desc', 'source', 'reference', 'credit', 'debit', '_actions'];

  private dialogRef: MatDialogRef<any>;
  constructor(private glJournalService: GlJournalService, public authService: AuthService, private router: Router,
              private dialog: MatDialog, private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.collection = this.glJournalService.getCollectionHandler();
    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.isReady = true;
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.glJournalService.getStats().pipe(tap(stats => this.tabs = stats)),
    ];
    if (this.authService.isAllowed('gljournal.properties.sourcedoc.read')) {
      listOfDependencies.push(this.glJournalService.getGlSourceDocs().pipe(tap((sourceDocs: any[]) => this.sourceDocs = sourceDocs)));
    }
    return forkJoin(listOfDependencies);
  }

  ngOnDestroy() {
    if (this.dialogRef) {
      this.dialogRef.close();
    }
    if (this.searchControl) {
      this.searchControl.setSearch(null);
    }
  }

  onRequest() {
    this.requestEvent.emit();
  }

  onResponse() {
    this.responseEvent.emit();
  }

  onErrors() {
    this.errorsEvent.emit();
  }

  addExtraFilter() {
    let currentFilter = this.collection.getFilter();
    currentFilter = this.appendExtraFilter(currentFilter);
    this.collection.setFilter(currentFilter);
  }

  private appendExtraFilter(filter: string | null) {
    if (!this.extraFilter) { return filter; }

    if (filter) {
      return filter += ' and ' + this.extraFilter;
    } else {
      return this.extraFilter;
    }
  }

  updateTabs(filter: string, search: string) {
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.glJournalService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
        this.tabs = stats;

        if (search) {
          const firstTab = this.tabs.find(tab => tab.count > 0);
          if (firstTab && firstTab !== this.tabs[0]) {
            this.router.navigate(['.'], { queryParams: { f__tab: firstTab.name }, queryParamsHandling: 'merge', relativeTo: this.route } );
          }
        }
      });

      this.currentFilter = filter;
      this.currentSearch = search;
    }
  }

  openJournalDetailsModal(journalEntry: GlJournalEntryModel) {
    this.dialogRef = this.dialog.open(GlJournalDetailsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: ['dialog-size-medium', 'full-width-content'],
      data: { journalEntry }
    });
    this.dialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.loading = true;
        this.collection.request().then(() => {
          this.glJournalService.getStats().toPromise().then((tabs) => {
            this.tabs = tabs;
            this.loading = false;
          });
        });
      }
    });
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];
    if (this.authService.isAllowed('gljournal.properties.date.read')){
      filters.push({
        name: 'date',
        label: 'Entry Date',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['date ge {{value}}', 'date le {{value}}'],
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('gljournal.properties.source.read')){
      filters.push({
        name: 'source',
        label: 'Source',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['source in {{value}}'],
        options: [
          {
            label: 'AP',
            value: 'AP'
          },
          {
            label: 'AR',
            value: 'AR'
          },
          {
            label: 'BK',
            value: 'BK'
          },
          {
            label: 'GL',
            value: 'GL'
          },
          {
            label: 'IC',
            value: 'IC'
          }
        ]
      });
    }
    if (this.authService.isAllowed('gljournal.properties.sourcedoc.read')){
      filters.push({
        name: 'sourcedoc',
        label: 'Source Doc',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['sourcedoc in {{value}}'],
        options: this.sourceDocs.map((sourceDoc: any) => ({
          label: `${sourceDoc.description}`,
          value: sourceDoc._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('gljournal.properties.debit.read')){
      filters.push({
        name: 'debit',
        label: 'Debit Amount',
        type: FILTER_TYPE_RANGE,
        queries: ['debit ge {{value}}', 'debit le {{value}}'],
        range: {
          type: 'number',
          min: 0
        }
      });
    }
    if (this.authService.isAllowed('gljournal.properties.credit.read')){
      filters.push({
        name: 'credit',
        label: 'Credit Amount',
        type: FILTER_TYPE_RANGE,
        queries: ['credit ge {{value}}', 'credit le {{value}}'],
        range: {
          type: 'number',
          min: 0
        }
      });
    }
    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }

}
