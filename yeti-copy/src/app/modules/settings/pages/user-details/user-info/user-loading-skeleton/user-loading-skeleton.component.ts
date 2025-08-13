import { Component, OnInit } from '@angular/core';
import {
  SKELETHON_COLUMN_TYPE,
  SkelethonConfig
} from '../../../../../../shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-user-loading-skeleton',
  templateUrl: './user-loading-skeleton.component.html'
})
export class UserLoadingSkeletonComponent implements OnInit {
  headerSkeleton: SkelethonConfig;
  headerActionsSkeleton: SkelethonConfig;
  userOverviewSkeleton: SkelethonConfig;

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
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6 ml-5 mr-3'},
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4 ml-5 mr-3'}
          ]
        },
      ]
    };

    const customerOverviewRow = {
      columnClass: 'justify-content-between mx-0 px-0',
      columns: [
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-16'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-16'},

      ]
    };

    this.userOverviewSkeleton = {
      rowClass: ' row item mx-0 px-0 my-3 justify-content-between',
      rows: Array(3).fill(customerOverviewRow)
    };

  }

}
