// tslint:disable: no-input-rename
// tslint:disable: no-output-rename

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { CollectionFilterDetails, FILTER_TYPE_MULTI_SELECT } from '../../../../shared/components/collection/filters/filters.component';
import { GlAccountsService } from '../../services/gl-accounts.service';
import { GlAccountModel } from '../../models/gl-account.model';
import { AuthService } from '../../../../core/services';
import { GlAccountDetailsPreviewComponent } from './account-details-preview/account-details-preview.component';

@Component({
  selector: 'app-gl-accounts-collection',
  templateUrl: './gl-accounts-collection.component.html',
  styleUrls: ['./gl-accounts-collection.component.scss']
})
export class GlAccountsCollectionComponent implements OnInit, OnDestroy {

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() hideSearch: boolean;

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  collection: CollectionHandler<GlAccountModel>;
  filters: CollectionFilterDetails[] = [];

  currentFilter: string;
  isReady: boolean;
  tableColumns: string[] = ['status', '_id', 'description', 'type', 'report', 'default', '_actions'];

  private dialogRef: MatDialogRef<any>;

  constructor(private glAccountsService: GlAccountsService, public authService: AuthService, private dialog: MatDialog) { }

  ngOnInit(): void {
    this.collection = this.glAccountsService.getCollectionHandler();
    this.filters = this.getFilters();
    setTimeout(() => this.isReady = true);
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

  openAccountDetailsModal(account: GlAccountModel) {
    this.dialogRef = this.dialog.open(GlAccountDetailsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: ['dialog-size-medium', 'full-width-content'],
      data: { account }
    });
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];
    if (this.authService.isAllowed('glaccounts.properties.type.read')){
      filters.push({
        name: 'type',
        label: 'Type',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['type in {{value}}'],
        options: [
          {
            label: 'Asset',
            value: 'ASSET'
          },
          {
            label: 'Equity',
            value: 'EQUITY'
          },
          {
            label: 'Expense',
            value: 'EXPENSE'
          },
          {
            label: 'Liability',
            value: 'LIABILITY'
          },
          {
            label: 'Revenue',
            value: 'REVENUE'
          }
        ]
      });
    }
    if (this.authService.isAllowed('glaccounts.properties.report.read')){
      filters.push({
        name: 'report',
        label: 'Report',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['report in {{value}}'],
        options: [
          {
            label: 'Balance',
            value: 'BALANCE'
          },
          {
            label: 'Earnings',
            value: 'EARNINGS'
          },
          {
            label: 'Income',
            value: 'INCOME'
          }
        ]
      });
    }
    if (this.authService.isAllowed('glaccounts.properties.default.read')){
      filters.push({
        name: 'default',
        label: 'Default',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['default in {{value}}'],
        options: [
          {
            label: 'Credit',
            value: 'CREDIT'
          },
          {
            label: 'Debit',
            value: 'DEBIT'
          }
        ]
      });
    }

    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }

}
