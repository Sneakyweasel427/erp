import { Component, OnInit } from '@angular/core';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, from } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { AuthService } from '../../../../core/services';
import { LayoutService } from '../../../../layout/layout.service';
import { PaymentTermModel } from '../../../customers/models';
import { PaymentTermsService } from '../../../customers/services';
import { PaymentApModel } from '../../models/paymentap.model';
import { PaymentApService } from '../../services/paymentsap.service';
import { PaymentMethodModel } from '../../models/payment-method.model';
import { PaymentMethodsService } from '../../services/payment-methods.service';
import { BankModel } from '../../../banking/models/bank.model';
import { BanksService } from '../../../banking/services/banks.service';
import { SettingsDashboardModel } from '../../../settings/models';

@Component({
  selector: 'app-paymentsap-dashboard',
  templateUrl: './paymentsap-dashboard.component.html',
  styleUrls: ['./paymentsap-dashboard.component.scss']
})
export class PaymentsapDashboardComponent implements OnInit {

  pageReady: boolean;
  paymentsApCollections: CollectionHandler<PaymentApModel>[] = [];
  stats: CollectionTabDetails[] = [];
  tableColumns: string[] = ['vendor', 'paymentdate', 'paymentno', 'amount'];
  dashboards: SettingsDashboardModel[];

  filters: CollectionFilterDetails[] = [];

  // Dependencies
  paymentTerms: PaymentTermModel[] = [];
  banks: BankModel[];
  paymentMethods: PaymentMethodModel[];

  constructor(private paymentsApService: PaymentApService, private router: Router, private paymentMethodService: PaymentMethodsService,
              private authService: AuthService, private layoutService: LayoutService, private snackBar: MatSnackBar,
              private paymentTermsService: PaymentTermsService, private banksService: BanksService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'AP Payments',
      createButton: this.authService.isAllowed('payments.methods.create') ? {label: 'New Payment AP', callback: () => this.router.navigate(['/', 'payables', 'payments', 'create'])} : null
    });

    forkJoin([
      this.fetchDependencies(),
      this.paymentsApService.getStats().pipe(tap(stats => this.stats = stats)),
    ]).toPromise().catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.filters = this.getFilters();
      if (this.dashboards.length) {
        this.dashboards.forEach((dashboard: SettingsDashboardModel, index: number) => {
          const paymentsApCollection = this.paymentsApService.getCollectionHandler().setFilter(dashboard.filter).setLimit(dashboard.limit).setSort(dashboard.sort);
          from(paymentsApCollection.request().catch((res: any) => {
            this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
          }).finally(() => {
            if (paymentsApCollection.getResults().length === 0) {
              this.dashboards.splice(index, 1);
            } else {
              this.paymentsApCollections.push(paymentsApCollection);
            }
            if (this.paymentsApCollections.length === this.dashboards.length) {
              this.pageReady = true;
            }
          }));
        });
      } else {
        this.pageReady = true;
      }
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.paymentsApService.getPaymentSettings().pipe(tap((paymentApSettings: any) => {
        this.dashboards = paymentApSettings.dashboards;
      }))
    ];
    if (this.authService.isAllowed('payments.properties.payments.read')) {
      listOfDependencies.push(this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
    }
    if (this.authService.isAllowed('payments.properties.method.read')) {
      listOfDependencies.push(this.paymentMethodService.getPaymentMethods().pipe(tap((paymentMethods) => this.paymentMethods = paymentMethods)));
    }
    if (this.authService.isAllowed('payments.properties.bankcode.read')) {
      listOfDependencies.push(this.banksService.getBanks().pipe(tap((banks) => this.banks = banks)));
    }
    return forkJoin(listOfDependencies);
  }

  goToPaymentApDetails(event, paymentAp: PaymentApModel) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('/payables/payments' + paymentAp._id, '_blank');
      } else {
        this.router.navigate(['/', 'payables', 'payments', paymentAp._id]);
      }
    }
  }

  getFilters(): CollectionFilterDetails[] {
    const filters: any = [];

    if (this.authService.isAllowed('payments.properties.vendno.read')) {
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

    if (this.authService.isAllowed('payments.properties.type.read')) {
      filters.push({
        name: 'type',
        label: 'Type',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['type in {{value}}'],
        searchEnabled: true,
        onApply: (values: any[]) => [values.join(',')],
        options: [
          {
            label: 'Payment',
            value: 'PAYMENT'
          },
          {
            label: 'Refund',
            value: 'REFUND'
          },
          {
            label: 'Apply',
            value: 'APPLY'
          }]
      });
    }

    if (this.authService.isAllowed('payments.properties.date.read')) {
      filters.push({
        name: 'date',
        label: 'Date',
        type: FILTER_TYPE_RANGE,
        queries: ['date ge {{value}}', 'date le {{value}}'],
        mapValues: (values: any[]) => values.map(date => date / 1000),
        range: {
          type: 'date'
        }
      });
    }

    if (this.authService.isAllowed('payments.properties.bankcode.read')) {
      filters.push({
        name: 'banks',
        label: 'Banks',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['bankcode in {{value}}'],
        options: this.banks.map((bank) => ({
          label: `${bank.name}`,
          value: bank._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }

    if (this.authService.isAllowed('payments.properties.method.read')) {
      filters.push({
        name: 'paymentMethod',
        label: 'Payment Method',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['method in {{value}}'],
        options: this.paymentMethods.map((paymentMethod) => ({
          label: `${paymentMethod.description}`,
          value: paymentMethod._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }

    if (this.authService.isAllowed('payments.properties.amount.read')) {
      filters.push({
        name: 'amtbetween',
        label: 'Amount Between',
        type: FILTER_TYPE_RANGE,
        queries: ['amount ge {{value}}', 'amount le {{value}}'],
        range: {
          type: 'number'
        }
      });
    }

    if (this.authService.isAllowed('payments.properties.unapplied.read')) {
      filters.push({
        name: 'unapplied',
        label: 'Unapplied Between',
        type: FILTER_TYPE_RANGE,
        queries: ['unapplied ge {{value}}', 'unapplied le {{value}}'],
        range: {
          type: 'number'
        }
      });
    }

    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }
}
