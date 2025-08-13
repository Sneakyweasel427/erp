import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, from } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { AdjustmentModel } from '../../models';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';
import { AdjustmentsService } from '../../services';
import { UsersService } from '../../../settings/services';
import { UserModel } from '../../../settings/models';

@Component({
  selector: 'app-adjustments-dashboard',
  templateUrl: './adjustments-dashboard.component.html',
  styleUrls: ['./adjustments-dashboard.component.scss']
})
export class AdjustmentsDashboardComponent implements OnInit {

  pageReady: boolean;
  adjustmentsCollection: CollectionHandler<AdjustmentModel>;
  statuses: CollectionTabDetails[] = [];
  tableColumns: string[] = ['status', 'adjustment', 'createdon', 'description', 'adjustdate'];
  filters: CollectionFilterDetails[] = [];

  // Dependencies
  users: UserModel[];

  constructor(private layouteService: LayoutService, private authService: AuthService, private router: Router,
              private snackBar: MatSnackBar, private adjustmentsService: AdjustmentsService, private usersService: UsersService) { }

  ngOnInit() {
    this.layouteService.setPageDetails({
      pageTitle: 'Adjustments',
      createButton: this.authService.isAllowed('inventory-adjustments.methods.create') ? {label: 'New Adjustment', callback: () => this.router.navigate(['/', 'inventory', 'adjustments', 'create']) } : null
    });

    this.adjustmentsCollection = this.adjustmentsService.getCollectionHandler().setFilter('status eq ENTERED').setLimit(10).setSort('-createdon');

    forkJoin([
      this.fetchDependencies(),
      this.adjustmentsService.getStatuses().pipe(tap(statuses => this.statuses = statuses)),
      from(this.adjustmentsCollection.request())
    ]).toPromise().catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.filters = this.getFilters();
      this.pageReady = true;
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [];

    if (this.authService.isAllowed('inventory-adjustments.properties.createdby.read')) {
      listOfDependencies.push(from(this.usersService.getCollectionHandler().changeLimit(9999)).pipe(tap((users: UserModel[]) => this.users = users)));
    }

    return forkJoin(listOfDependencies);
  }

  getFilters() {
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

  goToAdjustmentDetails(event, adjustment: AdjustmentModel) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('inventory/adjustments/details' + adjustment._id, '_blank');
      } else {
        this.router.navigate(['/', 'inventory', 'adjustments', 'details', adjustment._id]);
      }
    }
  }


}
