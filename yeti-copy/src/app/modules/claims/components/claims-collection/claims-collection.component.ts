// tslint:disable: no-input-rename
// tslint:disable: no-output-rename

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, from, tap } from 'rxjs';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ClaimItemsPreviewComponent } from './items-preview/items-preview.component';
import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { CollectionTabDetails } from 'src/app/shared/components/collection/tabs/tabs.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from 'src/app/shared/components/collection/filters/filters.component';
import { CustomerGroupModel, SaleRepModel } from 'src/app/modules/customers/models';
import { ClaimModel } from '../../models/claim.model';
import { UserModel } from 'src/app/modules/settings/models';
import { CustomerGroupsService, SalesRepsService } from 'src/app/modules/customers/services';
import { ClaimsService } from '../../services/claim.service';
import { AuthService } from 'src/app/core/services';
import { UsersService } from 'src/app/modules/settings/services';

@Component({
  selector: 'app-claims-collection',
  templateUrl: './claims-collection.component.html',
  styleUrls: ['./claims-collection.component.scss']
})
export class ClaimsCollectionComponent implements OnInit, OnDestroy {

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() hideSearch: boolean;

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  // Collection details
  collection: CollectionHandler<ClaimModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];

  // Dependencies
  customerGroups: CustomerGroupModel[] = [];
  saleReps: SaleRepModel[];
  users: UserModel[];

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  isReady: boolean;
  tableColumns: string[] = ['status', 'claimno', 'customer', 'audit_created', 'invno', 'salereps', 'value', 'last_update', '_actions'];
  printTemplates: any[];

  private dialogRef: MatDialogRef<any>;

  constructor(private router: Router, private route: ActivatedRoute, private dialog: MatDialog, private claimsService: ClaimsService,
              public authService: AuthService, private customerGroupsService: CustomerGroupsService, private salesRepsService: SalesRepsService,
              private usersService: UsersService) { }

  ngOnInit(): void {
    this.collection = this.claimsService.getCollectionHandler();

    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.isReady = true;
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.claimsService.getStats().pipe(tap(stats => this.tabs = stats)),
      this.claimsService.getClaimSettings().pipe(tap((claimSettings: any) =>  this.printTemplates = claimSettings.printTemplates)),
    ];

    if (this.authService.isAllowed('claims.properties.idgrp.read')) {
      listOfDependencies.push(this.customerGroupsService.getCustomerGroups().pipe(tap((customerGroups: CustomerGroupModel[]) => this.customerGroups = customerGroups)));
    }
    if (this.authService.isAllowed('claims.properties.salesreps.read')) {
      listOfDependencies.push(this.salesRepsService.getSalesReps().pipe(tap((saleReps: SaleRepModel[]) => this.saleReps = saleReps)));
    }
    if (this.authService.isAllowed('claims.properties.audit.created.by.read')) {
      listOfDependencies.push(from(this.usersService.getCollectionHandler().changeLimit(9999)).pipe(tap((users: UserModel[]) => this.users = users)));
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

  goToDetails(event, id: string) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
          window.open('/claims/' + id, '_blank');
      } else {
        this.router.navigate(['claims', id], {});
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
      this.claimsService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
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

  showItemsPreview(claim: ClaimModel) {
    this.dialogRef = this.dialog.open(ClaimItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: ['dialog-size-medium', 'full-width-content'],
      data: { claim }
    });
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];

    if (this.authService.isAllowed('claims.properties.custno.read')) {
      filters.push({
        name: 'custno',
        label: 'Customer No.',
        type: FILTER_TYPE_INPUT,
        queries: ['custno eq {{value}}'],
        input: {
          placeholder: 'Customer No.'
        }
      });
    }
    if (this.authService.isAllowed('claims.properties.idgrp.read')) {
      filters.push({
        name: 'group',
        label: 'Group',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['idgrp in {{value}}'],
        options: this.customerGroups.map((customerGroup: CustomerGroupModel) => ({ label: `${customerGroup.description}`, value: customerGroup._id })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('claims.properties.salesreps.read')) {
      filters.push({
        name: 'repCode',
        label: 'Sales Rep',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['salesreps.reps.repcode in {{value}}'],
        options: this.saleReps.map((saleRep: SaleRepModel) => ({ label: `${saleRep.firstname} ${saleRep.lastname}`, value: saleRep._id })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('claims.properties.claimtotal.read')) {
      filters.push({
        name: 'claimtotal',
        label: 'Value',
        type: FILTER_TYPE_RANGE,
        queries: ['claimtotal ge {{value}}', 'claimtotal le {{value}}'],
        range: {
          type: 'number',
          min: 0
        }
      });
    }
    if (this.authService.isAllowed('claims.properties.audit.created.by')) {
      filters.push({
        name: 'enteredBy',
        label: 'Entered By',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['audit.created.by.id in {{value}}'],
        options: this.users.map((user: UserModel) => ({ label: user.name, value: user._id })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }

    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }
}
