import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { forkJoin, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ItemInvoiceHistoryModel } from '../../../../receivables/models/item-invoice-history.model';
import { ItemCreditHistoryModel } from '../../../../receivables/models/item-credit-history.model';
import { SKELETHON_COLUMN_TYPE, SkelethonConfig } from '../../../../../shared/components/skelethon/skelethon.component';
import { AuthService } from 'src/app/core/services/auth.service';
import { CustomerDetailsService } from '../customer-details.service';
import { CustomerModel } from '../../../models';
import { CustomersService } from '../../../services';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { PrintService } from 'src/app/modules/print/services/print.service';
import { Router, UrlTree } from '@angular/router';

interface TabDetails {
  name: string;
  label: string;
  color: string;
  count: number;
  matIcon: string;
  disabled: boolean;
  data: MatTableDataSource<ItemInvoiceHistoryModel | ItemCreditHistoryModel>;
  tableColumns: string[];
}

const tableRow = {
  columnClass: 'justify-content-between mx-0 px-0',
  columns: [
    { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4' },
    { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6' },
    { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6' },
    { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4' },
    { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4' },
    { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4' },
    { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4' },
    { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4' }
  ]
};

@Component({
  selector: 'app-items-history',
  templateUrl: './items-history.component.html',
  styleUrls: ['./items-history.component.scss']
})
export class CustomerItemsHistoryComponent implements OnInit, OnDestroy {

  @ViewChild(MatSort, { static: true }) matSort: MatSort;

  creditDetailsDialog: MatDialogRef<DialogComponent>;

  customer: CustomerModel;
  customerDetailsSubscription: Subscription;

  pageReady: boolean;
  headerSkeletonConfig: SkelethonConfig;
  tableSkeletonConfig: SkelethonConfig;
  invoicesTableData: MatTableDataSource<any>;
  creditsTableData: MatTableDataSource<any>;

  // Initialize here to show while loading
  tabs: TabDetails[] = [
    {
      name: 'invoices',
      label: 'Invoices',
      color: 'success',
      count: 0,
      matIcon: 'receipt',
      disabled: true,
      data: null,
      tableColumns: []
    },
    {
      name: 'credits',
      label: 'Credits',
      color: 'warn',
      count: 0,
      matIcon: 'post_add',
      disabled: true,
      data: null,
      tableColumns: []
    }
  ];
  currentTab: TabDetails = this.tabs[0];

  displayedColumns: string[] = [];
  downloading: boolean;

  constructor(private pageService: CustomerDetailsService, private authService: AuthService, private customersService: CustomersService, private dialog: MatDialog,
    private router: Router, private printService: PrintService) { }

  ngOnInit() {
    this.prepareSkeletons();

    this.customerDetailsSubscription = this.pageService.customerDetails.subscribe((customer: CustomerModel) => {
      if (customer) {
        this.customer = customer;
        forkJoin([
          this.customersService.getCustomerCreditsItems(this.customer._id).pipe(tap((credits) => {
            this.creditsTableData = new MatTableDataSource(credits);
          })),
          this.customersService.getCustomeInvoicesItems(this.customer._id).pipe(tap((invoices) => {
            this.invoicesTableData = new MatTableDataSource(invoices);
          }))
        ]).toPromise().then(() => {
          // Reassign data sorting paths to make sorting work
          this.invoicesTableData.sortingDataAccessor = (item, property) => {
            switch (property) {
              case 'item': return item._id.itemno;
              case 'year': return item._id.year;
              case 'month': return item._id.month;
              case 'qty': return item.qty;
              case 'value': return item.value;
              default: return item[property];
            }
          };
          this.creditsTableData.sortingDataAccessor = (item, property) => {
            switch (property) {
              case 'item': return item._id.itemno;
              case 'year': return item._id.year;
              case 'month': return item._id.month;
              case 'qty': return item.qty;
              case 'value': return item.value;
              default: return item[property];
            }
          };
          this.tabs = this.prepareTabs();
          // Reset currentTab with updated data
          this.currentTab = this.tabs[0];
          this.pageReady = true;
        });
      }
    });
  }

  onExport() {
    let url: UrlTree;
    let filter = 'custno eq ' + this.customer._id;

    this.downloading = true;
    if (this.currentTab.name === 'invoices') {
      url = this.router.createUrlTree(['/exports/item-history-invoices'], { queryParams: { f: filter } });
    } else {
      url = this.router.createUrlTree(['/exports/item-history-credits'], { queryParams: { f: filter } });
    }

    this.printService.downloadFile(url.toString()).finally(() => this.downloading = false);
  }

  ngOnDestroy() {
    this.customerDetailsSubscription.unsubscribe();
    if (this.creditDetailsDialog) {
      this.creditDetailsDialog.close();
    }
  }

  showCreditDetails(templateRef, item) {
    this.creditDetailsDialog = this.dialog.open(DialogComponent, {
      panelClass: 'full-width-content',
      disableClose: true,
      data: {
        header: 'Item Credit Details',
        content: templateRef,
        item: item
      }
    });
  }

  setSorting(matSort) {
    if (!this.matSort) {
      this.matSort = matSort;
    }
    this.currentTab.data.sort = matSort;
  }

  // Convert numeric month value to name
  getMonthName(month: number) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[month - 1];
  }

  private prepareTabs(): TabDetails[] {
    return [
      {
        name: 'invoices',
        label: 'Invoices',
        color: 'success',
        count: this.invoicesTableData.filteredData.length ? this.invoicesTableData.filteredData.length : 0,
        matIcon: 'receipt',
        disabled: !(this.invoicesTableData.filteredData.length),
        data: this.invoicesTableData,
        tableColumns: ['image', 'item', 'description', 'invoices', 'year', 'month', 'qty', 'value']
      },
      {
        name: 'credits',
        label: 'Credits',
        color: 'warn',
        count: this.creditsTableData.filteredData.length ? this.creditsTableData.filteredData.length : 0,
        matIcon: 'post_add',
        disabled: !(this.creditsTableData.filteredData.length),
        data: this.creditsTableData,
        tableColumns: ['image', 'item', 'description', 'credits', 'year', 'month', 'qty', 'value', '_actions']
      }
    ];
  }

  private prepareSkeletons() {
    return [
      this.headerSkeletonConfig = {
        columnClass: '',
        rowClass: 'mx-0 bg-primary-300 py-3 border-bottom border-primary-600',
        rows: Array(1).fill(tableRow)
      },
      this.tableSkeletonConfig = {
        columnClass: '',
        rowClass: ' mx-0 py-3 border-bottom border-primary-600',
        rows: Array(10).fill(tableRow)
      }
    ];
  }

}
