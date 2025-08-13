import { Component, OnInit } from '@angular/core';
import { SkelethonConfig, SKELETHON_COLUMN_TYPE } from 'src/app/shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-exemption-create-loading-skeleton',
  templateUrl: './exemption-create-loading-skeleton.component.html',
  styleUrls: ['./exemption-create-loading-skeleton.component.scss']
})
export class ExemptionCreateLoadingSkeletonComponent implements OnInit {

  exemptionCreateSkeleton: SkelethonConfig;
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

    this.exemptionCreateSkeleton = {
      rowClass: 'row item mx-0 mb-30 px-0 my-3 justify-content-between',
      rows: [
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
            { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6' },
            { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6 ' }
          ]
        }
      ]
    };
  }
}
