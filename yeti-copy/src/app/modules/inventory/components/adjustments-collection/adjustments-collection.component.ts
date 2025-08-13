// tslint:disable: no-output-rename
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { tap } from 'rxjs/operators';
import { forkJoin, from } from 'rxjs';

import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { UserModel } from '../../../settings/models';
import { AdjustmentModel } from '../../models';
import { AdjustmentsService } from '../../services';
import { AuthService } from '../../../../core/services';
import { UsersService } from '../../../settings/services';
import { AdjustmentItemsPreviewComponent } from './adjustment-items-preview/adjustment-items-preview.component';

@Component({
  selector: 'app-adjustments-collection',
  templateUrl: './adjustments-collection.component.html',
  styleUrls: ['./adjustments-collection.component.scss']
})
export class AdjustmentsCollectionComponent implements OnInit, OnDestroy {

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() hideSearch: boolean;

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  // Collection details
  collection: CollectionHandler<AdjustmentModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];

  // Dependencies
  users: UserModel[];

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  isReady: boolean;
  tableColumns: string[] = ['status', 'adjustment', 'date', 'description', 'createdby', '_actions'];
  printTemplates: any[];

  private dialogRef: MatDialogRef<any>;

  constructor(private adjustmentsService: AdjustmentsService, private router: Router, private route: ActivatedRoute,
              private dialog: MatDialog, public authService: AuthService, private usersService: UsersService) { }

  ngOnInit(): void {
    this.collection = this.adjustmentsService.getCollectionHandler();
    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.isReady = true;
    });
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

  goToDetails(event, id: string) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/inventory/adjustments/details' + id, '_blank');
      } else {
        this.router.navigate(['inventory', 'adjustments', 'details', id], {});
      }
    }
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
      this.adjustmentsService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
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

  showItemsPreview(adjustment: AdjustmentModel) {
    this.dialogRef = this.dialog.open(AdjustmentItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: ['dialog-size-medium', 'full-width-content'],
      data: { adjustment }
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.adjustmentsService.getStats().pipe(tap(stats => this.tabs = stats)),
      this.adjustmentsService.getAdjustmentsSettings().pipe(tap((adjusmentsSettings: any) => this.printTemplates = adjusmentsSettings.printTemplates)),
    ];

    if (this.authService.isAllowed('inventory-adjustments.properties.createdby.read')) {
      listOfDependencies.push(from(this.usersService.getCollectionHandler().changeLimit(9999)).pipe(tap((users: UserModel[]) => this.users = users)));
    }

    return forkJoin(listOfDependencies);
  }

  private getFilters() {
    const filters: any = [];

    if (this.authService.isAllowed('inventory-adjustments.properties.adjustdate.read')){
      filters.push({
        name: 'adjustDate',
        label: 'Adjust Date',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['adjustdate ge {{value}}', 'adjustdate le {{value}}'],
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('inventory-adjustments.properties.createdby.read')) {
      filters.push({
        name: 'createdBy',
        label: 'Entered By',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join('\',\'')],
        queries: ['createdby in \'{{value}}\''],
        options: this.users.map((user: UserModel) => ({label: user.name, value: user.name})).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('inventory-adjustments.properties.createdon.read')){
      filters.push({
        name: 'createdDate',
        label: 'Created Date',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['createdon ge {{value}}', 'createdon le {{value}}'],
        range: {
          type: 'date'
        }
      });
    }

    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }

}
