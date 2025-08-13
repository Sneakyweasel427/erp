import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, from } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { BillModel } from '../../models/bill.model';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';
import { BillsService } from '../../services/bills.service';
import { PaymentTermModel } from '../../../customers/models';
import { PaymentTermsService } from '../../../customers/services';
import { VendorGroupModel } from '../../../vendors/models';
import { VendorGroupsService } from '../../../vendors/services/vendor-groups.service';
import { SettingsDashboardModel } from '../../../settings/models';

@Component({
  selector: 'app-bills-dashboard',
  templateUrl: './bills-dashboard.component.html',
  styleUrls: ['./bills-dashboard.component.scss']
})
export class BillsDashboardComponent implements OnInit {

  pageReady: boolean;
  billsCollections: CollectionHandler<BillModel>[] = [];
  tabs: CollectionTabDetails[] = [];
  tableColumns: string[] = ['vendor', 'billdate', 'billno', 'amount'];
  dashboards: SettingsDashboardModel[];

  filters: CollectionFilterDetails[] = [];
  selectedCountryCode: string;

  // Dependencies
  vendorGroups: VendorGroupModel[];
  paymentTerms: PaymentTermModel[] = [];

  constructor(private layoutService: LayoutService, private authService: AuthService, private router: Router,
              private billsService: BillsService, private snackBar: MatSnackBar, private paymentTermsService: PaymentTermsService,
              private vendorGroupsService: VendorGroupsService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Bills',
      createButton: this.authService.isAllowed('bills.methods.create') ? { label: 'New Bill', callback: () => this.router.navigate(['/', 'payables', 'bills', 'create']) } : null,
    });

    forkJoin([
      this.fetchDependencies(),
      this.billsService.getStats().pipe(tap(statuses => this.tabs = statuses)),
    ]).toPromise().catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.filters = this.getFilters();
      if (this.dashboards.length) {
        this.dashboards.forEach((dashboard: SettingsDashboardModel, index: number) => {
          const billsCollection = this.billsService.getCollectionHandler().setFilter(dashboard.filter).setLimit(dashboard.limit).setSort(dashboard.sort);
          from(billsCollection.request().catch((res: any) => {
            this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
          }).finally(() => {
            if (billsCollection.getResults().length === 0) {
              this.dashboards.splice(index, 1);
            } else {
              this.billsCollections.push(billsCollection);
            }
            if (this.billsCollections.length === this.dashboards.length) {
              this.pageReady = true;
            }
          }));
        });
      } else {
        this.pageReady = true;
      }
    });
  }

  goToBillDetails(event, bill: BillModel) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('/payables/bills/' + bill._id, '_blank');
      } else {
        this.router.navigate(['/', 'payables', 'bills', bill._id]);
      }
    }
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.billsService.getBillSettings().pipe(tap((billSettings: any) => {
        this.dashboards = billSettings.dashboards;
      }))
    ];

    if (this.authService.isAllowed('bills.properties.idgrp.read')) {
      listOfDependencies.push(this.vendorGroupsService.getVendorGroups().pipe(tap((vendorGroups: VendorGroupModel[]) => this.vendorGroups = vendorGroups)));
    }
    if (this.authService.isAllowed('bills.properties.terms.read')) {
      listOfDependencies.push(this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
    }

    return forkJoin(listOfDependencies);
  }

  getFilters(): CollectionFilterDetails[] {
    const filters: any = [];

    if (this.authService.isAllowed('bills.properties.vendno.read')) {
      filters.push({
        name: 'vendno',
        label: 'Vendno ',
        type: FILTER_TYPE_INPUT,
        queries: ['vendno eq {{value}}'],
        input: {
          placeholder: 'Vendno'
        }
      });
    }

    if (this.authService.isAllowed('bills.properties.idgrp.read')) {
      filters.push({
        name: 'group',
        label: 'Group',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['idgrp in {{value}}'],
        options: this.vendorGroups.map((vendorGroup: VendorGroupModel) => ({
          label: `${vendorGroup.description}`,
          value: vendorGroup._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }

    if (this.authService.isAllowed('bills.properties.billdate.read')) {
      filters.push({
        name: 'billdate',
        label: 'Bill Date',
        type: FILTER_TYPE_RANGE,
        queries: ['billdate ge {{value}}', 'billdate le {{value}}'],
        mapValues: (values: any[]) => values.map(date => date / 1000),
        range: {
          type: 'date'
        }
      });
    }

    if (this.authService.isAllowed('bills.properties.podate.read')) {
      filters.push({
        name: 'podate',
        label: 'PO Date',
        type: FILTER_TYPE_RANGE,
        queries: ['podate ge {{value}}', 'podate le {{value}}'],
        mapValues: (values: any[]) => values.map(date => date / 1000),
        range: {
          type: 'date'
        }
      });
    }

    if (this.authService.isAllowed('bills.properties.terms.read')) {
      filters.push({
        name: 'paymentTerm',
        label: 'Terms',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['terms in {{value}}'],
        options: this.paymentTerms.map((paymentTerm: PaymentTermModel) => ({label: `${paymentTerm.description}`, value: paymentTerm._id})).sort((a, b) => a.label.localeCompare(b.label))
      });
    }

    if (this.authService.isAllowed('bills.properties.amtbaldue.read')) {
      filters.push({
        name: 'amtbaldue',
        label: 'Amt. Balance Due',
        type: FILTER_TYPE_RANGE,
        queries: ['amtbaldue ge {{value}}', 'amtbaldue le {{value}}'],
        range: {
          type: 'number'
        }
      });
    }

    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }

}
