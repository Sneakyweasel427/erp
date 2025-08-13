// tslint:disable: no-input-rename
// tslint:disable: no-output-rename

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { ReceiptModel } from '../../models';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { ReceiptsService } from '../../services';
import { CustomerGroupModel } from '../../../customers/models';
import { Country } from '../../../../shared/interfaces';
import { CountriesService } from '../../../../shared/services';
import { AuthService } from '../../../../core/services';
import { CustomerGroupsService } from '../../../customers/services';

@Component({
  selector: 'app-receipts-collection',
  templateUrl: './receipts-collection.component.html',
  styleUrls: ['./receipts-collection.component.scss']
})
export class ReceiptsCollectionComponent implements OnInit, OnDestroy {

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() hideSearch: boolean;
  @Input() showCreate: boolean;
  @Input() createParams: {
    custno?: string;
    ordno?: string;
  };

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  // Collection details
  collection: CollectionHandler<ReceiptModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];
  statuses: any;

  // Dependencies
  customerGroups: CustomerGroupModel[];
  countries: Country[];

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  isReady: boolean;
  downloading: boolean;
  tableColumns: string[] = ['method', 'rcptno', 'date', 'customer', 'document', 'notes', 'amount', 'appliedto', 'createdon', '_actions' ];
  printTemplates: any[];
  
  private dialogRef: MatDialogRef<any>;

  constructor(private router: Router, private route: ActivatedRoute, private receiptsService: ReceiptsService,
              private countriesService: CountriesService, private authService: AuthService, private customerGroupsService: CustomerGroupsService,
              private snackBar: MatSnackBar) { }

  ngOnInit(): void {
    this.collection = this.receiptsService.getCollectionHandler();
    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.tabs = this.prepareTabs(this.statuses);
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

  fetchDependencies() {
    const listOfDependencies: any = [
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.receiptsService.getStatuses().pipe(tap(stats => this.statuses = stats)),
      this.receiptsService.getReceiptsSettings().pipe(tap(receiptSettings => this.printTemplates = receiptSettings.printTemplates))
    ];
    listOfDependencies.push(this.customerGroupsService.getCustomerGroups().pipe(tap((customerGroups: CustomerGroupModel[]) => this.customerGroups = customerGroups)));

    return forkJoin(listOfDependencies);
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

  private prepareTabs(stats?): CollectionTabDetails[] {
    return [
      {
        name: 'payment',
        query: 'type eq PAYMENT',
        matIcon: 'check_circle',
        label: 'Payments',
        count: stats ? stats.PAYMENT ? stats.PAYMENT : 0 : null,
        color: 'success',
        disabled: !(stats && stats.PAYMENT > 0)
      },
      {
        name: 'refund',
        query: 'type eq REFUND',
        matIcon: 'pending',
        label: 'Refunds',
        count: stats ? stats.REFUND ? stats.REFUND : 0 : null,
        color: 'error',
        disabled: !(stats && stats.REFUND > 0)
      },
      {
        name: 'apply',
        query: 'type eq APPLY',
        matIcon: 'loop',
        label: 'Apply',
        count: stats ? stats.APPLY ? stats.APPLY : 0 : null,
        color: 'warn',
        disabled: !(stats && stats.APPLY > 0)
      },
      {
        name: 'canceled',
        query: 'type eq CANCELED',
        matIcon: 'cancel',
        label: 'Canceled',
        count: stats ? stats.CANCELED ? stats.CANCELED : 0 : null,
        color: 'primary',
        disabled: !(stats && stats.CANCELED > 0)
      }
    ];
  }

  updateTabs(filter: string, search: string) {
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.receiptsService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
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

  goToDetails(event, id: string) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/receivables/receipts/' + id, '_blank');
      } else {
        this.router.navigate(['receivables', 'receipts', id], {});
      }
    }
  }

  showComingSoonMsg() {
    this.snackBar.open(`Feature coming soon.`, null, { duration: 3000 });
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

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];
    filters.push({
      name: 'date',
        label: 'Date',
      type: FILTER_TYPE_RANGE,
      queries: ['date ge {{value}}', 'date le {{value}}'],
      range: {
        type: 'date'
      }
    });
    filters.push({
      name: 'customer',
        label: 'Customer',
      type: FILTER_TYPE_INPUT,
      queries: ['customer eq {{value}}'],
      input: {
        placeholder: 'Contains',
      }
    });
    filters.push({
      name: 'amount',
        label: 'Amount',
      type: FILTER_TYPE_RANGE,
      queries: ['amounttotal ge {{value}}', 'amounttotal le {{value}}'],
      range: {
      type: 'number',
        min: 0
      }
    });
    filters.push({
      name: 'createdOn',
        label: 'Created on',
      type: FILTER_TYPE_RANGE,
      queries: ['createdon ge {{value}}', 'createdon le {{value}}'],
      range: {
        type: 'date'
      }
    });
    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }

}
