import { Component, OnInit } from '@angular/core';
import {SKELETHON_COLUMN_TYPE, SkelethonConfig} from '../../../../../../shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-user-applications-loading-skeleton',
  templateUrl: './loading-skeleton.component.html'
})
export class UserApplicationsLoadingSkeletonComponent implements OnInit {

  formSkeleton: SkelethonConfig;
  applicationsSkeleton: SkelethonConfig;

  constructor() { }

  ngOnInit(): void {
    this.prepareSkeletons();
  }

  prepareSkeletons() {
    this.formSkeleton = {
      columnClass: 'justify-content-between',
      rows: [
        {columns: [{type: SKELETHON_COLUMN_TYPE.LINE, class: 'w-100'}]},
        {columns: [{type: SKELETHON_COLUMN_TYPE.LINE, class: 'w-100'}]},
      ]
    };

    const applicationRow = {
      columnClass: 'py-5',
      columns: [
        {class: 'col-1 py-2'},
        {type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-2 py-2'},
        {class: 'col-1 py-2'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-10 py-2'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-9 py-2'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-9 py-2'},
        {class: 'col-1 py-2'},
        {type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-2 py-2'},
        {class: 'col-1 py-2'}
      ]
    };

    this.applicationsSkeleton = {
      rowClass: 'py-4',
      rows: Array(1).fill(applicationRow)
    };
  }

}
