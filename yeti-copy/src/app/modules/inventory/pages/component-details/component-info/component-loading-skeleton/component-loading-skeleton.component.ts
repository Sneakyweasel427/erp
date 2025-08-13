import { Component, OnInit } from '@angular/core';
import {SKELETHON_COLUMN_TYPE, SkelethonConfig} from '../../../../../../shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-component-loading-skeleton',
  templateUrl: './component-loading-skeleton.component.html'
})
export class ComponentLoadingSkeletonComponent implements OnInit {

  headerSkeleton: SkelethonConfig;
  headerActionsSkeleton: SkelethonConfig;
  componentOverviewSkeleton: SkelethonConfig;
  instructionOverviewSkeleton: SkelethonConfig;
  componentOverviewSkeletonPicture: SkelethonConfig;
  constructor() { }

  ngOnInit(): void {
    this.prepareSkelethons();
  }

  private prepareSkelethons() {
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
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-3'},
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-3 ml-5'},
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6 ml-5'}
          ]
        },
      ]
    };

    const componentOverviewRow = {
      columnClass: 'justify-content-between mx-0 px-0',
      columns: [
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-16'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-16'},

      ]
    };
    const componentOverviewRowPicture = {
      columnClass: 'justify-content-between mx-0 px-0',
      columns: [
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-32'},
      ]
    };
    const instructionOverviewRow = {
      columnClass: 'justify-content-between mx-0 px-0',
      columns: [
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-29'},

      ]
    };

    this.componentOverviewSkeleton = {
      rowClass: ' row item mx-0 px-0 my-3 justify-content-between',
      rows: Array(10).fill(componentOverviewRow)
    };
    this.componentOverviewSkeletonPicture = {
      rowClass: ' row item mx-0 px-0 my-3 justify-content-between',
      rows: Array(10).fill(componentOverviewRowPicture)
    };
    this.instructionOverviewSkeleton = {
      rowClass: 'row item mx-0 px-0 my-3 justify-content-between',
      rows: Array(2).fill(instructionOverviewRow)
    };

  }

}
