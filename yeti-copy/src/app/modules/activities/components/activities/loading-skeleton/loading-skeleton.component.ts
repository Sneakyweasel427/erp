import { Component, OnInit } from '@angular/core';
import { SkelethonConfig, SKELETHON_COLUMN_TYPE } from 'src/app/shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-activities-loading-skeleton',
  templateUrl: './loading-skeleton.component.html',
  styleUrls: ['./loading-skeleton.component.scss']
})

export class ActivitiesLoadingSkeletonComponent implements OnInit {

  centerColumnActivitiesTopSkeleton: SkelethonConfig;
  centerColumnActivitiesTopRightSkeleton: SkelethonConfig;
  centerColumnActivitiesBottomSkeleton: SkelethonConfig;


  constructor() { }

  ngOnInit(): void {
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
  }
}
