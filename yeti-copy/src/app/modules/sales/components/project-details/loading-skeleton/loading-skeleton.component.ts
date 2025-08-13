import { Component, OnInit } from '@angular/core';
import { SKELETHON_COLUMN_TYPE, SkelethonConfig } from '../../../../../shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-loading-skeleton',
  templateUrl: './loading-skeleton.component.html'
})
export class LoadingSkeletonComponent implements OnInit {
  headerSkeleton: SkelethonConfig;
  headerActionsSkeleton: SkelethonConfig;
  projectOverviewSkeleton: SkelethonConfig;
  tableOverviewSkeleton: SkelethonConfig;

  constructor() {}

  ngOnInit(): void {
    this.prepareSkeletons();
  }


  private prepareSkeletons() {
    this.headerSkeleton = {
      columnClass: 'p-1',
      rows: [
        {columns: [{type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-10'}]},
        {columns: [{type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'}]},
      ]
    };
    this.headerActionsSkeleton = {
      columnClass: 'p-1',
      rowClass: 'justify-content-end',
      rows: [
        {
          columns: [
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-3 ml-5 mr-3'}
          ]
        },
      ]
    };

    const projectOverviewRow = {
      columnClass: 'justify-content-between mx-0 px-0',
      columns: [
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-16'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-16'},

      ]
    };
    const tableOverviewRow = {
      columnClass: 'mx-0 px-0',
      columns: [
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36'},

      ]
    };

    this.projectOverviewSkeleton = {
      rowClass: ' row item mx-0 px-0 my-3 justify-content-between',
      rows: Array(2).fill(projectOverviewRow)
    };
    this.tableOverviewSkeleton = {
      rowClass: 'row item mx-0 px-0 my-3',
      rows: Array(4).fill(tableOverviewRow)
    };

  }

}
