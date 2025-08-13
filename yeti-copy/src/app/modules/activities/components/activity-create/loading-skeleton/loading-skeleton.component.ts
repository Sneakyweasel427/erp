import { Component, Input, OnInit } from '@angular/core';
import { SkelethonConfig, SKELETHON_COLUMN_TYPE } from 'src/app/shared/components/skelethon/skelethon.component';

import { ActivityModel } from '../../../models/activity.model';

@Component({
  selector: 'app-activity-create-skeleton',
  templateUrl: './loading-skeleton.component.html',
  styleUrls: ['./loading-skeleton.component.scss']
})
export class ActivityCreateSkeletonComponent implements OnInit {

  @Input() activity: ActivityModel;

  titleSkeleton: SkelethonConfig;
  cardSkeleton: SkelethonConfig;
  contentSkeleton: SkelethonConfig;

  constructor() { }

  ngOnInit(): void {
    this.titleSkeleton = {
      rowClass: 'w-100 m-0 p-0',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-15 mb-1' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36' }] }
      ]
    };

    this.cardSkeleton = {
      rowClass: 'w-100 m-0 p-0',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36 justify-content-center mb-3' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36  justify-content-center mb-3' }] }
      ]
    };

    this.contentSkeleton = {
      rowClass: 'w-100 m-0 p-0',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36 p-0' }] }
      ]
    };
   }
}
