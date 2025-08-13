import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { forkJoin, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CreditsService, ReceivablesService } from '../../../../receivables/services';
import { ItemInvoiceHistoryModel } from '../../../../receivables/models/item-invoice-history.model';
import { ItemCreditHistoryModel } from '../../../../receivables/models/item-credit-history.model';
import { SKELETHON_COLUMN_TYPE, SkelethonConfig } from '../../../../../shared/components/skelethon/skelethon.component';
import { ItemModel } from '../../../models';
import { ItemDetailsService } from '../item-details.service';
import { AuthService } from 'src/app/core/services/auth.service';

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
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4'}
  ]
};

@Component({
  selector: 'app-item-sales-history',
  templateUrl: './item-sales-history.component.html',
  styleUrls: ['./item-sales-history.component.scss']
})
export class ItemSalesHistoryComponent implements OnInit, OnDestroy {

  @ViewChild(MatSort, {static: true}) matSort: MatSort;

  item: ItemModel;
  itemDetailsSubscription: Subscription;

  pageReady: boolean;
  headerSkeletonConfig: SkelethonConfig;
  tableSkeletonConfig: SkelethonConfig;
  invoicesTableData: MatTableDataSource<ItemInvoiceHistoryModel>;
  creditsTableData: MatTableDataSource<ItemCreditHistoryModel>;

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

  constructor(private pageService: ItemDetailsService, private receivablesService: ReceivablesService, private creditsService: CreditsService,
      private authService: AuthService) { }

  ngOnInit() {
    this.prepareSkeletons();

    this.itemDetailsSubscription = this.pageService.itemDetails.subscribe(item => {
      if (item) {
        this.item = item;

        forkJoin( [
          this.receivablesService.getHistoryByItem(this.item._id).pipe(tap((invoices) => {
            this.invoicesTableData = new MatTableDataSource(invoices);
          })),
          this.creditsService.getHistoryByItem(this.item._id).pipe(tap((credits) => {
            this.creditsTableData = new MatTableDataSource(credits);
          }))
        ]).toPromise().then(() => {
          // Reassign data sorting paths to make sorting work
          this.invoicesTableData.sortingDataAccessor = (item, property) => {
            switch (property) {
              case 'custname': return item._id.custname;
              case 'custno': return item._id.custno;
              case 'invoices': return item.itemdata[0]._id;
              case 'shipped': return item.itemdata[0].qtyshipped;
              case 'unitprice': return item.itemdata[0].unitprice;
              case 'year': return item._id.invfiscyr;
              case 'month': return item._id.invfiscper;
              default: return item[property];
            }
          };
          this.creditsTableData.sortingDataAccessor = (item, property) => {
            switch (property) {
              case 'custname': return item._id.custname;
              case 'custno': return item._id.custno;
              case 'credits': return item.itemdata[0]._id;
              case 'credited': return item.itemdata[0].qtyreturn;
              case 'unitprice': return item.itemdata[0].unitprice;
              case 'year': return item._id.crdfiscyr;
              case 'month': return item._id.crdfiscper;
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

  ngOnDestroy() {
    this.itemDetailsSubscription.unsubscribe();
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
        tableColumns: ['custno', 'invoices', 'shipped', 'unitprice', 'year', 'month', 'qtytotal']
      },
      {
        name: 'credits',
        label: 'Credits',
        color: 'warn',
        count: this.creditsTableData.filteredData.length ? this.creditsTableData.filteredData.length : 0,
        matIcon: 'post_add',
        disabled: !(this.creditsTableData.filteredData.length),
        data: this.creditsTableData,
        tableColumns: ['custno', 'credits', 'credited', 'unitprice', 'year', 'month', 'qtytotal']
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
