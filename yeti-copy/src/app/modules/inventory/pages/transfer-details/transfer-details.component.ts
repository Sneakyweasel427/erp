import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';
import { TransfersService } from '../../services';
import { TransferDetailsService } from './transfer-details.service';
import { TransferModel } from '../../models';

@Component({
  selector: 'app-transfer-details',
  templateUrl: './transfer-details.component.html'
})
export class PageTransferDetailsComponent implements OnInit, OnDestroy {
  navLinks = [
    {
      label: 'Transfer Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private layoutService: LayoutService,
              private pageService: TransferDetailsService, private authService: AuthService, private transfersService: TransfersService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: [{label: 'Transfers', link: ['/inventory/transfers']}, {label: this.route.snapshot.parent.params.id}],
      createButton: this.authService.isAllowed('transfers.methods.create') ? {label: 'New Transfer', callback: () => this.router.navigate(['/', 'inventory', 'transfers', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for Transfers',
        onSubmit: ((value: string) => {
          if (!!value) { this.router.navigate(['/', 'inventory', 'transfers', 'list'], { queryParams: { search: value }}); }
        }).bind(this)
      }
    });

    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push({
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }

    this.transfersService.getTransfer(this.route.snapshot.parent.params.id).toPromise().then((transfer: TransferModel) => {
      this.pageService.transferDetails.next(transfer);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.transferDetails.next(null);
  }

}
