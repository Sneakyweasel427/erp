import { Component, OnInit } from '@angular/core';
import {
  SKELETHON_COLUMN_TYPE,
  SkelethonConfig
} from 'src/app/shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-lead-loading-skeleton',
  templateUrl: './lead-loading-skeleton.component.html'
})
export class LeadLoadingSkeletonComponent implements OnInit {
  headerSkeleton: SkelethonConfig;
  headerActionsSkeleton: SkelethonConfig;
  leadOverviewSkeleton: SkelethonConfig;
  notesOverviewSkeleton: SkelethonConfig;

  constructor() { }

  ngOnInit(): void {
    this.prepareSkeletons();
  }

  prepareSkeletons() {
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
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4 ml-5 mr-3'}
          ]
        },
      ]
    };

    const leadOverviewRow = {
      columnClass: 'justify-content-between mx-0 px-0',
      columns: [
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-16'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-16'},

      ]
    };
    const notesOverviewRow = {
      columnClass: 'justify-content-between mx-0 px-0',
      columns: [
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-29'},

      ]
    };

    this.leadOverviewSkeleton = {
      rowClass: ' row item mx-0 px-0 my-3 justify-content-between',
      rows: Array(5).fill(leadOverviewRow)
    };
    this.notesOverviewSkeleton = {
      rowClass: 'row item mx-0 px-0 my-3 justify-content-between',
      rows: Array(2).fill(notesOverviewRow)
    };

  }

}
