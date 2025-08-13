import { Component, OnInit } from '@angular/core';
import {SKELETHON_COLUMN_TYPE, SkelethonConfig} from '../../../../../shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-credit-create-loading-skeleton',
  templateUrl: './credit-create-loading-skeleton.component.html'
})
export class CreditCreateLoadingSkeletonComponent implements OnInit {

  creditCreateSkeleton: SkelethonConfig;
  stepSkeleton: SkelethonConfig;

  constructor() { }

  ngOnInit(): void {
    this.prepareSkeletons();
  }

  private prepareSkeletons() {
    this.stepSkeleton = {
      rowClass: 'row item mx-0 px-0 justify-content-between',
      rows: [
        {
          columns: [
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36'}
          ]
        }
      ]
    };

    this.creditCreateSkeleton = {
      rowClass: 'row item mx-0 px-0 my-4 justify-content-between',
      rows: [
        {
          columns: [
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36'},
          ]
        },
        {
          columns: [
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36'}
          ]
        },
        {
          columns: [
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18'},
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18'},
          ]
        },
        {
          columns: [
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18'},
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18'},
          ]
        },
        {
          columns: [
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18'},
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-9'},
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-9'},
          ]
        },
        {
          columns: [
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-3'},
          ]
        },
        {
          columns: [
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36'},
          ]
        },
        {
          columns: [
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18'},
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-18'}
          ]
        },
        {
          columns: [
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36'},
          ]
        }
      ]
    };
  }

}
