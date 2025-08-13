import { Component, OnInit } from '@angular/core';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, from } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CreditApModel } from '../../models/creditsap.model';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { CreditApService } from '../../services/creditsap.service';
import { AuthService } from '../../../../core/services';
import { LayoutService } from '../../../../layout/layout.service';
import { PaymentTermModel } from '../../../customers/models';
import { PaymentTermsService } from '../../../customers/services';
import { VendorGroupModel } from '../../../vendors/models';
import { VendorGroupsService } from '../../../vendors/services/vendor-groups.service';
import { SettingsDashboardModel } from '../../../settings/models';

@Component({
  selector: 'app-creditsap-dashboard',
  templateUrl: './creditsap-dashboard.component.html',
  styleUrls: ['./creditsap-dashboard.component.scss']
})
export class CreditsApDashboardComponent implements OnInit {

  pageReady: boolean;
  creditsApCollections: CollectionHandler<CreditApModel>[] = [];
  tabs: CollectionTabDetails[] = [];
  tableColumns: string[] = ['vendor', 'creditdate', 'creditno', 'amount'];
  dashboards: SettingsDashboardModel[];

  filters: CollectionFilterDetails[] = [];

  // Dependencies
  paymentTerms: PaymentTermModel[] = [];
  vendorGroups: VendorGroupModel[];

  constructor(private creditsApService: CreditApService, private router: Router, private dialog: MatDialog,
              private authService: AuthService, private layoutService: LayoutService, private snackBar: MatSnackBar,
              private paymentTermsService: PaymentTermsService, private vendorGroupsService: VendorGroupsService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'AP Credits',
      createButton: this.authService.isAllowed('creditsap.methods.create') ? {label: 'New Credit AP', callback: () => this.router.navigate(['payables', 'creditsap', 'create'])} : null
    });

    forkJoin([
      this.fetchDependencies(),
      this.creditsApService.getStats().pipe(tap(stats => this.tabs = stats)),
    ]).toPromise().catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.filters = this.getFilters();
      if (this.dashboards.length) {
        this.dashboards.forEach((dashboard: SettingsDashboardModel, index: number) => {
          const creditsApCollection = this.creditsApService.getCollectionHandler().setFilter(dashboard.filter).setLimit(dashboard.limit).setSort(dashboard.sort);
          from(creditsApCollection.request().catch((res: any) => {
            this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
          }).finally(() => {
            if (creditsApCollection.getResults().length === 0) {
              this.dashboards.splice(index, 1);
            } else {
              this.creditsApCollections.push(creditsApCollection);
            }
            if (this.creditsApCollections.length === this.dashboards.length) {
              this.pageReady = true;
            }
          }));
        });
      } else {
        this.pageReady = true;
      }
    });
  }

  goToCreditApDetails(event, creditAp: CreditApModel) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('/payables/creditsap' + creditAp._id, '_blank');
      } else {
        this.router.navigate(['/', 'payables', 'creditsap', creditAp._id]);
      }
    }
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.creditsApService.getCreditApSettings().pipe(tap((creditApSettings: any) => {
        this.dashboards = creditApSettings.dashboards;
      }))
    ];

    if (this.authService.isAllowed('creditsap.properties.idgrp.read')) {
      listOfDependencies.push(this.vendorGroupsService.getVendorGroups().pipe(tap((vendorGroups: VendorGroupModel[]) => this.vendorGroups = vendorGroups)));
    }

    if (this.authService.isAllowed('creditsap.properties.terms.read')) {
      listOfDependencies.push(this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
    }

    return forkJoin(listOfDependencies);
  }

  getFilters(): CollectionFilterDetails[] {
    const filters: any = [];

    if (this.authService.isAllowed('creditsap.properties.vendno.read')) {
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

    if (this.authService.isAllowed('creditsap.properties.idgrp.read')) {
      filters.push({
        name: 'group',
        label: 'Group',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['idgrp in {{value}}'],
        options: this.vendorGroups.map((vendorGroup: VendorGroupModel) => ({label: `${vendorGroup.description}`, value: vendorGroup._id})).sort((a, b) => a.label.localeCompare(b.label))
      });
    }

    if (this.authService.isAllowed('creditsap.properties.creditdate.read')) {
      filters.push({
        name: 'creditdate',
        label: 'Credit Date',
        type: FILTER_TYPE_RANGE,
        queries: ['creditdate ge {{value}}', 'creditdate le {{value}}'],
        mapValues: (values: any[]) => values.map(date => date / 1000),
        range: {
          type: 'date'
        }
      });
    }

    if (this.authService.isAllowed('creditsap.properties.podate.read')) {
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

    if (this.authService.isAllowed('creditsap.properties.terms.read')) {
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

    if (this.authService.isAllowed('creditsap.properties.amtbalavail.read')) {
      filters.push({
        name: 'amtbaldue',
        label: 'Amt. Balance Due',
        type: FILTER_TYPE_RANGE,
        queries: ['amtbalavail ge {{value}}', 'amtbalavail le {{value}}'],
        range: {
          type: 'number'
        }
      });
    }

    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }
}
