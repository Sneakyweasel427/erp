import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, from } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { ItemLocationModel, TransferModel } from '../../models';
import { CollectionFilterDetails, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';
import { LocationsService, TransfersService } from '../../services';
import { UsersService } from '../../../settings/services';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { UserModel } from '../../../settings/models';

@Component({
  selector: 'app-transfers-dashboard',
  templateUrl: './transfers-dashboard.component.html',
  styleUrls: ['./transfers-dashboard.component.scss']
})
export class TransfersDashboardComponent implements OnInit {

  pageReady: boolean;
  transfersCollection: CollectionHandler<TransferModel>;
  statuses: CollectionTabDetails[] = [];
  tableColumns: string[] = ['status', 'description', 'type', 'transdate'];
  filters: CollectionFilterDetails[] = [];

  // Dependencies
  locations: ItemLocationModel[];
  users: UserModel[];

  constructor(private layoutService: LayoutService, private authService: AuthService, private router: Router,
              private snackBar: MatSnackBar, private transfersService: TransfersService, private usersService: UsersService,
              private locationsService: LocationsService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Transfers',
      createButton: this.authService.isAllowed('transfers.methods.create') ? { label: 'New Transfer', callback: () => this.router.navigate(['/', 'inventory', 'transfers', 'create']) } : null
    });

    this.transfersCollection = this.transfersService.getCollectionHandler().setFilter('status eq ENTERED').setLimit(10).setSort('-createdon');

    forkJoin([
      this.fetchDependencies(),
      this.transfersService.getStatuses().pipe(tap(statuses => this.statuses = statuses)),
      from(this.transfersCollection.request())
    ]).toPromise().catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.filters = this.getFilters();
      this.pageReady = true;
    });
  }

  goToTransferDetails(event, transfer: TransferModel) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('inventory/transfers/details' + transfer._id, '_blank');
      } else {
        this.router.navigate(['/', 'inventory', 'transfers', 'details', transfer._id]);
      }
    }
  }

  fetchDependencies() {
    const listOfDependencies: any = [];

    if (this.authService.isAllowed('transfers.properties.createdby.read')) {
      listOfDependencies.push(from(this.usersService.getCollectionHandler().changeLimit(9999)).pipe(tap((users: UserModel[]) => this.users = users)));
    }
    if (this.authService.isAllowed('transfers.properties.items.read')) {
      listOfDependencies.push(from(this.locationsService.getLocations().pipe(tap((locations: ItemLocationModel[]) => this.locations = locations))));
    }

    return forkJoin(listOfDependencies);
  }

  getFilters() {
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
        name: 'enteredBy',
        label: 'Entered By',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join('\',\'')],
        queries: ['enteredby in \'{{value}}\''],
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
