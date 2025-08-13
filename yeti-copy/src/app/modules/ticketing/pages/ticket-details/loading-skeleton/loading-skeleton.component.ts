import { Component, OnInit } from '@angular/core';

import { SKELETHON_COLUMN_TYPE, SkelethonConfig } from 'src/app/shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-ticket-details-skeleton',
  templateUrl: './loading-skeleton.component.html',
  styleUrls: ['./loading-skeleton.component.scss']
})
export class TicketDetailsSkeletonComponent implements OnInit {

  leftColumnHeaderSkeleton: SkelethonConfig;
  leftColumnSecondHeaderSkeleton: SkelethonConfig;
  leftColumnSecondHeaderRightSkeleton: SkelethonConfig;
  leftColumnUsersSkeleton: SkelethonConfig;
  leftColumnDocumentsSkeleton: SkelethonConfig;
  leftColumnDocumentsHeaderSkeleton: SkelethonConfig;
  leftColumnDocumentsButtonSkeleton: SkelethonConfig;
  leftColumnLastUpdateSkeleton: SkelethonConfig;
  centerColumnActivitiesTopSkeleton: SkelethonConfig;
  centerColumnActivitiesTopRightSkeleton: SkelethonConfig;
  rightColumnRefSummarySkeleton: SkelethonConfig;
  rightColumnRefSummaryHeaderSkeleton: SkelethonConfig;
  centerColumnActivitiesBottomSkeleton: SkelethonConfig;

  constructor() { }

  ngOnInit(): void {
    this.leftColumnHeaderSkeleton = {
      columnClass: 'p-1',
      rowClass: 'mx-2 mb-1 justify-content-between',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18 mb-2' }, { type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-2 mb-2' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-30 mb-3' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-10' }, { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-12' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-10' }, { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-12' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-10' }, { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-12' }] }
      ]
    };

    this.leftColumnSecondHeaderSkeleton = {
      columnClass: 'p-1',
      rowClass: 'my-1 ml-3 justify-content-start',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-6' },{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-20' }] },
      ]
    };

    this.leftColumnSecondHeaderRightSkeleton = {
      columnClass: 'p-1',
      rowClass: 'my-1 mr-3 justify-content-between',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-4' }, { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-24' }] },
      ]
    };

    this.leftColumnUsersSkeleton = {
      columnClass: 'p-1',
      rowClass: 'my-2 mx-3 justify-content-start',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-4' },{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-28' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-4' },{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-28' }] },
      ]
    };

    this.leftColumnDocumentsHeaderSkeleton = {
      columnClass: 'p-1',
      rowClass: 'my-2 mx-3 justify-content-start',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18' }] },
      ]
    };

    this.leftColumnDocumentsSkeleton = {
      columnClass: 'p-1',
      rowClass: 'my-2 mx-3 justify-content-start',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-6' },{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-30' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-6' },{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-30' }] },
      ]
    };

    this.leftColumnDocumentsButtonSkeleton = {
      columnClass: 'p-1 p-0',
      rowClass: 'my-2 mx-3 ml-0 justify-content-end',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-36' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-36' }] },
      ]
    };

    this.leftColumnLastUpdateSkeleton = {
      columnClass: 'p-1',
      rowClass: 'my-2 mx-3 justify-content-between',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-16' },{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-9' },] },
      ]
    };

    this.centerColumnActivitiesTopSkeleton = {
      columnClass: 'p-1',
      rowClass: 'my-2 mx-0 justify-content-start',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6' }, { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-26' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36' }] },
      ]
    };

    this.centerColumnActivitiesTopRightSkeleton = {
      columnClass: 'p-1',
      rowClass: 'my-2 mx-0 justify-content-end',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-12' }, { type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-2' }] },
      ]
    };

    this.centerColumnActivitiesBottomSkeleton = {
      columnClass: 'p-1',
      rowClass: 'my-2 mx-0 justify-content-between',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36' },] },
      ]
    };

    this.rightColumnRefSummaryHeaderSkeleton = {
      columnClass: 'p-1',
      rowClass: 'my-2 mx-3 justify-content-between',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-14' },{ type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-2' }] },
      ]
    };

    this.rightColumnRefSummarySkeleton = {
      columnClass: 'p-1',
      rowClass: 'my-0 mx-3 justify-content-between',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-10' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-24' }] },
      ]
    };
  }

}
