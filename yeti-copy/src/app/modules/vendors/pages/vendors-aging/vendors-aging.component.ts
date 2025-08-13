import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { ReceivablesService } from '../../../receivables/services';
import { BillModel } from '../../../payables/models/bill.model';
import { BillsService } from '../../../payables/services/bills.service';
import { LayoutService } from '../../../../layout/layout.service';
import { CollectionComponent, CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { PrintService } from '../../../print/services/print.service';
import { StatementDetailsPreviewComponent } from '../../components/statement-details-preview/statement-details-preview.component';
import { AuthService } from '../../../../core/services';


@Component({
  selector: 'app-vendors-aging',
  templateUrl: './vendors-aging.component.html',
  styleUrls: ['./vendors-aging.component.scss']
})
export class VendorsAgingComponent implements OnInit, OnDestroy {

  private dialogRef: MatDialogRef<any>;

  @ViewChild(CollectionComponent) listComponent: CollectionComponent<BillModel>;

  collection: CollectionHandler<BillModel>;
  tabs: CollectionTabDetails[] = [];
  searchComponent: CollectionSearchControl;

  today: number;
  currentSearch: string;
  pageReady: boolean;

  constructor(private receivablesService: ReceivablesService, private router: Router, private billsService: BillsService,
              private layoutService: LayoutService, private route: ActivatedRoute, private  printService: PrintService,
              private dialog: MatDialog, private snackBar: MatSnackBar, private authService: AuthService) {}

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Vendors Aging',
      searchInput: {placeholder: 'Search for vendors aging...'}
    });
    this.searchComponent = this.layoutService.searchComponent;

    this.collection = this.billsService.getCollectionHandler();
    this.tabs = this.prepareTabs();
    this.today = Math.floor(new Date().getTime() / 1000);
    // TODO same quickfix as vendor-statements
    setTimeout(() => {this.pageReady = true; }, 500);
  }

  ngOnDestroy() {
    if (this.searchComponent) {
      this.searchComponent.setSearch(null);
    }
  }

  goToItem(event, id: string) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('/payables/bills/' + id, '_blank');
      } else {
        this.router.navigate([`payables/bills/${id}`], {});
      }
    }
  }

  updatePageTitle() {
    if (this.collection.getSearch()) {
      this.layoutService.setPageTitle(`Your search results for: '${this.collection.getSearch()}'`);
    } else {
      this.layoutService.setPageTitle('Vendors Aging');
    }
  }

  updateTabs(search: string) {
    if (this.currentSearch !== search) {
        this.tabs = this.prepareTabs();
        if (search) {
          const firstTab = this.tabs.find(tab => tab.count > 0);
          if (firstTab && firstTab !== this.tabs[0]) {
            this.router.navigate(['.'], {queryParams: {f__tab: firstTab.name}, queryParamsHandling: 'merge', relativeTo: this.route});
          }
        }
      }
    this.currentSearch = search;
    }

  onExport(){
    this.snackBar.open(`Feature coming soon.`, null, { duration: 3000, panelClass: ['bg-white', 'text-black'] });
  }

  showItemsPreview(bill: BillModel) {
    const _id = bill.vendno;
    this.dialogRef = this.dialog.open(StatementDetailsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: 'dialog-size-auto',
      data: { _id }
    });
  }

  goToPrintPreview(bill) {
    const url = this.router.createUrlTree(['/', 'print', 'preview'], { queryParams: { resource: 'reports', identifier: 'vendor-statement', vendno: bill.vendno } });
    window.open(url.toString(), '_blank');
  }


  private prepareTabs(): CollectionTabDetails[] {
    return [
      {
        name: 'all',
        query: 'amtbaldue gt 0.001',
        matIcon: 'paid',
        label: 'All',
        color: 'info'
      },
      {
        name: '30',
        query: 'amtbaldue gt 0.001 and ' + this.computeDueDateFilter('30'),
        matIcon: 'paid',
        label: '1 - 30 Days',
        color: 'success'
      },
      {
        name: '60',
        query: 'amtbaldue gt 0.001 and ' + this.computeDueDateFilter('60'),
        matIcon: 'paid',
        label: '31 - 60 Days',
        color: 'blue'
      },
      {
        name: '90',
        query: 'amtbaldue gt 0.001 and ' + this.computeDueDateFilter('90'),
        matIcon: 'paid',
        label: '61 - 90 Days',
        color: 'warn'
      },
      {
        name: '90o',
        query: 'amtbaldue gt 0.001 and ' + this.computeDueDateFilter('90o'),
        matIcon: 'paid',
        label: 'Over 90 Days',
        color: 'error'
      }
    ];
  }

  private computeDueDateFilter(days: string) {
    const now = this.today;
    let filter = '';

    const day30: number = (now - (30 * 3600 * 24));
    const day60: number = (now - (60 * 3600 * 24));
    const day90: number = (now - (90 * 3600 * 24));
    const day900: number = (now - (900 * 3600 * 24));

    switch (days) {
      case '30':
        filter = 'duedates.duedate ge ' + day30 + ' and duedates.duedate lt ' + now;
        break;
      case '60':
        filter = 'duedates.duedate ge ' + day60 + ' and duedates.duedate lt ' + day30;
        break;
      case '90':
        filter = 'duedates.duedate ge ' + day90 + ' and duedates.duedate lt ' + day60;
        break;
      case '90o':
        filter = 'duedates.duedate ge ' + day900 + ' and duedates.duedate lt ' + day90;
        break;
      default: {
        filter = 'amtbaldue gt 0.001';
        break;
      }
    }
    return filter;

  }

  private computeDueDays(duedates) {
    const now = new Date().getTime();
    let dueDays = 0;
    const due = new Date(duedates * 1000).getTime();
    const diff = (now - due);
    const diffDays = Math.ceil(diff / (1000 * 3600 * 24));
    if (diffDays > dueDays) {
      dueDays = diffDays;
    }
    return dueDays;
  }
}
