import { Component, OnInit } from '@angular/core';
import {SKELETHON_COLUMN_TYPE, SkelethonConfig} from '../../../../../shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-user-create-loading-skeleton',
  templateUrl: './user-create-loading-skeleton.component.html',
  styleUrls: ['./user-create-loading-skeleton.component.scss']
})
export class UserCreateLoadingSkeletonComponent implements OnInit {
  userCreateSkeleton: SkelethonConfig;
  stepSkeleton: SkelethonConfig;

  constructor() { }

  ngOnInit(): void {
    this.prepareSkelethons();
  }

  private prepareSkelethons() {

    this.stepSkeleton = {
      rowClass: 'row item mx-0 px-0 justify-content-between',
      rows: [
        {
          columns: [
            { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36' },
          ]
        }
      ]
    };

    this.userCreateSkeleton = {
      rowClass: 'row item mx-0 px-0 my-3 justify-content-between',
      rows: [
        {
          columns: [
            { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6 pb-3 pt-3' }
          ]
        },
        {
          columns: [
            { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18' },
            { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18' }
          ]
        },
        {
          columns: [
            { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18' },
            { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18' }
          ]
        },
        {
          columns: [
            { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18' },
            { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18' }
          ]
        },
        {
          columns: [
            { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-9 py-2 mt-30' },
            { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-9 py-2 mt-30 offset-18' }
          ]
        }
      ]
    };

  }

}
