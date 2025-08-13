import { Component, OnInit } from '@angular/core';

import { SKELETHON_COLUMN_TYPE, SkelethonConfig } from '../../../../../shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-loading-skeleton',
  templateUrl: './loading-skeleton.component.html'
})
export class LoadingSkeletonComponent implements OnInit {

  transfersOverviewSkeleton: SkelethonConfig;

  constructor() {
  }

  ngOnInit() {
    this.prepareSkeletons();
  }

  private prepareSkeletons() {
    const transfersOverviewRow = {
      columnClass: 'mx-0 px-0',
      columns: [
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36'},
      ]
    };

    this.transfersOverviewSkeleton = {
      rowClass: ' row item mx-0 px-0 my-3 justify-content-between',
      rows: Array(15).fill(transfersOverviewRow)
    };
  }
}
