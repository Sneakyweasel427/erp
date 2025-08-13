// tslint:disable: no-output-rename

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, from, tap } from 'rxjs';

import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { CollectionFilterDetails, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { UserModel } from '../../../settings/models';
import { TransfersService } from '../../services';
import { TransferModel } from '../../models';
import { AuthService } from '../../../../core/services';
import { UsersService } from '../../../settings/services';
import { TransferItemsPreviewComponent } from './transfer-items-preview/transfer-items-preview.component';


@Component({
  selector: 'app-transfers-collection',
  templateUrl: './transfers-collection.component.html',
  styleUrls: ['./transfers-collection.component.scss']
})
export class TransfersCollectionComponent implements OnInit, OnDestroy {

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() hideSearch: boolean;

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  // Collection details
  collection: CollectionHandler<TransferModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];

  // Dependencies
  users: UserModel[];

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  isReady: boolean;
  tableColumns: string[] = ['status', 'transferno', 'date', 'description', 'createdby', '_actions'];
  printTemplates: any[];

  private dialogRef: MatDialogRef<any>;

  constructor(private transfersService: TransfersService, private router: Router, private route: ActivatedRoute,
              private dialog: MatDialog, public authService: AuthService, private usersService: UsersService) { }

  ngOnInit(): void {
    this.collection = this.transfersService.getCollectionHandler();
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
        window.open('/inventory/transfers/details' + id, '_blank');
      } else {
        this.router.navigate(['inventory', 'transfers', 'details', id], {});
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
      this.transfersService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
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

  showItemsPreview(transfer: TransferModel) {
    this.dialogRef = this.dialog.open(TransferItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: ['dialog-size-medium', 'full-width-content'],
      data: { transfer }
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.transfersService.getStats().pipe(tap(stats => this.tabs = stats)),
      this.transfersService.getTransferSettings().pipe(tap((transferSettings:any) => this.printTemplates = transferSettings.printTemplates)),
    ];

    if (this.authService.isAllowed('transfers.properties.createdby.read')) {
      listOfDependencies.push(from(this.usersService.getCollectionHandler().changeLimit(9999)).pipe(tap((users: UserModel[]) => this.users = users)));
    }

    return forkJoin(listOfDependencies);
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];

    if (this.authService.isAllowed('transfers.properties.transdate.read')){
      filters.push({
        name: 'transDate',
        label: 'Transfer Date',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['transdate ge {{value}}', 'transdate le {{value}}'],
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('transfers.properties.createdby.read')) {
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
    if (this.authService.isAllowed('transfers.properties.createdon.read')){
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
