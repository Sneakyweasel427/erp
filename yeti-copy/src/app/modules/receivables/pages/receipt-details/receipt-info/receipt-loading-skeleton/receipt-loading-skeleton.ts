import {Component, OnInit} from '@angular/core';
import {
  SKELETHON_COLUMN_TYPE,
  SkelethonConfig
} from '../../../../../../shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-receipt-loading-skeleton',
  templateUrl: './receipt-loading-skeleton.html'
})
export class ReceiptLoadingSkeletonComponent implements OnInit {

  headerSkeleton: SkelethonConfig;
  headerActionsSkeleton: SkelethonConfig;
  receiptOverviewSkeleton: SkelethonConfig;

  constructor() {
  }

  ngOnInit() {
    this.prepareSkeletons();
  }


  private prepareSkeletons() {
    this.headerSkeleton = {
      columnClass: 'p-1',
      rows: [
        {columns: [{type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-8'}]},
        {columns: [{type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4'}]},
      ]
    };
    this.headerActionsSkeleton = {
      columnClass: 'p-1',
      rowClass: 'justify-content-end',
      rows: [
        {
          columns: [
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-8 ml-5'},
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-3 ml-5 mr-3'}
          ]
        },
      ]
    };

    const receiptOverviewRow = {
      columnClass: 'mx-0 px-0',
      columns: [
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36'}
      ]
    };

    this.receiptOverviewSkeleton = {
      rowClass: 'row item mx-0 px-0 my-3',
      rows: Array(14).fill(receiptOverviewRow)
    };
  }

}
