import { Component, OnInit } from '@angular/core';
import {SKELETHON_COLUMN_TYPE, SkelethonConfig} from '../../../../../../shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-return-loading-skeleton',
  templateUrl: './return-loading-skeleton.component.html',
  styleUrls: ['./return-loading-skeleton.component.scss']
})
export class ReturnLoadingSkeletonComponent implements OnInit {

  headerSkeleton: SkelethonConfig;
  headerActionsSkeleton: SkelethonConfig;
  returnOverviewSkeleton: SkelethonConfig;
  instructionOverviewSkeleton: SkelethonConfig;

  constructor() { }

  ngOnInit(): void {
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
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'},
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6 ml-5'},
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-8 ml-5'},
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-3 ml-5 mr-3'}
          ]
        },
      ]
    };

    const orderOverviewRow = {
      columnClass: 'justify-content-between mx-0 px-0',
      columns: [
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-16'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-16'},

      ]
    };
    const instructionOverviewRow = {
      columnClass: 'justify-content-between mx-0 px-0',
      columns: [
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-29'},

      ]
    };

    this.returnOverviewSkeleton = {
      rowClass: ' row item mx-0 px-0 my-3 justify-content-between',
      rows: Array(10).fill(orderOverviewRow)
    };

    this.instructionOverviewSkeleton = {
      rowClass: 'row item mx-0 px-0 my-3 justify-content-between',
      rows: Array(2).fill(instructionOverviewRow)
    };

  }

}
