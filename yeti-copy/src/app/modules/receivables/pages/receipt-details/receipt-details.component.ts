import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { LayoutService } from 'src/app/layout/layout.service';
import { ReceiptModel } from '../../models';
import { ReceiptsService } from '../../services';
import { ReceiptDetailsService } from './receipt-details.service';


@Component({
  selector: 'app-receipt-details',
  templateUrl: './receipt-details.component.html',
  styleUrls: ['./receipt-details.component.scss']
})
export class ReceiptDetailsComponent implements OnInit, OnDestroy {
  navLinks: any[] = [
    {
      label: 'Receipt Info',
      path: './receipt-info'
    },
    {
      label: 'Documents & Activities',
      path: './documents-and-activities'
    }
  ];

  notFound: boolean;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private layoutService: LayoutService,
    private pageService: ReceiptDetailsService,
    private receiptsService: ReceiptsService
  ) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Receipt', link: ['/receivables/receipts'] },  { label: this.route.snapshot.parent.params.id }],
      createButton: { label: 'New Receipt', callback: () => this.router.navigate(['/', 'receivables', 'receipts', 'create']) },
      searchInput: {
        placeholder: 'Search for receipts',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'receivables', 'receipts'], { queryParams: { search: value } }); } }).bind(this)
      },
      // timelinePanel: {
      //   documentId: this.route.snapshot.parent.params.id
      // }
    });

    this.receiptsService.getReceipt(this.route.snapshot.parent.params.id).toPromise().then((receipt: ReceiptModel) => {
      this.pageService.receiptDetails.next(receipt);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.receiptDetails.next(null);
  }
}
