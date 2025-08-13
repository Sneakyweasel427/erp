import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { UntypedFormBuilder } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';

import { LayoutService } from '../../../../layout/layout.service';
import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { SKELETHON_COLUMN_TYPE, SkelethonConfig } from '../../../../shared/components/skelethon/skelethon.component';
import { GlAccountModel } from '../../models/gl-account.model';
import { ReportsService } from '../../../reports/services/reports.service';
import { GlAccountsService } from '../../services/gl-accounts.service';
import { GlAccountDetailsPreviewComponent } from '../../components/gl-accounts-collection/account-details-preview/account-details-preview.component';

const resultsListRow = {
  columnClass: 'justify-content-between mx-0 px-0',
  columns: [
    {type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-3 px-5'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-7'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-7'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-7'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'}
  ]
};

@Component({
  selector: 'app-gl-trial-balance-list',
  templateUrl: './gl-trial-balance.component.html'
})
export class GlTrialBalanceListComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  report: any;
  searchValue: string;
  accounts: GlAccountModel[];
  searchForm: FormGroup;
  loading: boolean;
  resultsListSkeleton: SkelethonConfig = {
    rowClass: ' row item mx-0 px-0 pt-25 pb-25 justify-content-between row-border-bottom',
    rows: Array(30).fill(resultsListRow)
  };
  resultsListHeaderSkeleton: SkelethonConfig = {
    rowClass: ' row item mx-0 px-0 pt-10 pb-10 justify-content-between row-border-top row-border-bottom bg-grey-100',
    rows: [{
      columns: [
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-3'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-7'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-7'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-7'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'}
      ]
    }]
  };

  tableColumns = ['_id', 'desc', 'debit', 'credit', '_actions'];

  private dialogRef: MatDialogRef<any>;
  constructor(private layoutService: LayoutService, private router: Router, private route: ActivatedRoute, private snackBar: MatSnackBar,
              private reportsService: ReportsService, private dialog: MatDialog, private glAccountsService: GlAccountsService, private fb: UntypedFormBuilder) { }

  ngOnInit(): void {
    this.loading = true;

    this.layoutService.setPageDetails({
      searchInput: {
        placeholder: `Search Trial Balances`
      },
      pageTitle: 'Trial Balance'
    });

    this.layoutService.searchComponent.registerOnChange((value) => {
      this.searchValue = value;
    });

    const today = Math.floor(new Date().getTime() / 1000);
    this.searchForm = this.fb.group({
      date: [today],
      fromaccount: [''],
      toaccount: [''],
      hidezero: [true]
    });
    this.getReport(today);
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search')}'`);
    } else {
      this.layoutService.setPageTitle(`Trial Balance`);
    }
  }

  getReport(date) {
    this.reportsService.runReport('trial-balance', `date=${date}`).toPromise().then((report) => {
      this.report = report.data['trial-balance'][0];
      this.glAccountsService.getGlAccounts().toPromise().then((accounts) => {
        this.accounts = accounts;
      }).catch((res) => {
        const errorMessage = res.error?.message ? res.error.message : 'There was an error';
        this.snackBar.open(errorMessage, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
      }).finally(() => this.loading = false);
    });
  }

  applyFilters(line: any, search: string, filters: any) {
    let searchMatch = false;

    if (search) {
      if (!searchMatch) {
        searchMatch = searchMatch || line._id.toUpperCase().includes(search.toUpperCase());
      }
      if (!searchMatch) {
        searchMatch = searchMatch || line.desc.toUpperCase().includes(search.toUpperCase());
      }
      if (!searchMatch) {
        searchMatch = searchMatch || line.debit.toString().includes(search);
      }
      if (!searchMatch) {
        searchMatch = searchMatch || line.credit.toString().includes(search);
      }
    }

    let filterMatch = false;
    const lineAcctNo = +line._id.replace('-', '');
    const fromAccountNo = +filters.fromaccount.replace('-', '');
    const toAccountNo = +filters.toaccount.replace('-', '');
    if (filters.fromaccount && filters.toaccount && filters.hidezero === true) {
      if (!filterMatch) {
        filterMatch = filterMatch || (lineAcctNo >= fromAccountNo && lineAcctNo <= toAccountNo && (line.credit !== 0 || line.debit !== 0));
      }
    }
    if (filters.fromaccount && filters.toaccount && filters.hidezero === false) {
      if (!filterMatch) {
        filterMatch = filterMatch || (lineAcctNo >= fromAccountNo && lineAcctNo <= toAccountNo);
      }
    }
    if (filters.fromaccount && !filters.toaccount && filters.hidezero === true) {
      if (!filterMatch) {
        filterMatch = filterMatch || (lineAcctNo >= fromAccountNo && (line.credit !== 0 || line.debit !== 0));
      }
    }
    if (filters.fromaccount && !filters.toaccount && filters.hidezero === false) {
      if (!filterMatch) {
        filterMatch = filterMatch || (lineAcctNo >= fromAccountNo);
      }
    }
    if (!filters.fromaccount && filters.toaccount && filters.hidezero === true) {
      if (!filterMatch) {
        filterMatch = filterMatch || (lineAcctNo <= toAccountNo && (line.credit !== 0 || line.debit !== 0));
      }
    }
    if (!filters.fromaccount && filters.toaccount && filters.hidezero === false) {
      if (!filterMatch) {
        filterMatch = filterMatch || (lineAcctNo <= toAccountNo);
      }
    }
    if (!filters.fromaccount && !filters.toaccount && filters.hidezero === true) {
      if (!filterMatch) {
        filterMatch = filterMatch || (line.credit !== 0 || line.debit !== 0);
      }
    }

    if (search && (filters.fromaccount || filters.toaccount || filters.hidezero)) {
      return searchMatch && filterMatch;
    } else if (!search && (filters.fromaccount || filters.toaccount || filters.hidezero)) {
      return filterMatch;
    } else if (search && !filters.fromaccount && !filters.toaccount && !filters.hidezero) {
      return searchMatch;
    } else {
      return true;
    }
  }

  openAccountDetailsModal(account) {
    this.dialogRef = this.dialog.open(GlAccountDetailsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: ['dialog-size-medium', 'full-width-content'],
      data: { account }
    });
  }

  mapDatePickerValue(timestamp: number) {
    if (!timestamp) { return; }
    return new Date(timestamp * 1000);
  }

  onDateChanged(e) {
    const date = e.getTime() / 1000;
    this.loading = true;
    this.getReport(date);
  }

  goToPrintPreview() {
    const url = this.router.createUrlTree(
      ['/', 'print', 'preview'],
      {
        queryParams: {
          resource: 'reports',
          identifier: 'trial-balance',
          date: this.searchForm.get('date').value,
          from: this.searchForm.get('fromaccount').value,
          to: this.searchForm.get('toaccount').value,
          hidezero: this.searchForm.get('hidezero').value
        }
      }
    );
    window.open(url.toString(), '_blank');
  }

}
