import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { SkelethonConfig, SKELETHON_COLUMN_TYPE } from 'src/app/shared/components/skelethon/skelethon.component';
import { LineItemModel, OrderModel, ProjectModel } from '../../../models';
import { OrdersService } from '../../../services';
import { ProjectDetailsService } from '../project-details.service';

@Component({
  selector: 'app-project-items',
  templateUrl: './project-items.component.html',
  styleUrls: ['./project-items.component.scss']
})
export class ProjectItemsComponent implements OnInit, OnDestroy {

  projectDetailsSubscription: Subscription;
  orders:  CollectionHandler<OrderModel>;
  projectItems: LineItemModel[] = [];
  loading: boolean;
  resultsListSkeleton: SkelethonConfig;
  resultsListHeaderSkeleton: SkelethonConfig;

  constructor(private pageService: ProjectDetailsService, private ordersService: OrdersService) { }

  ngOnInit() {

    const resultsListRow = {
      columnClass: 'justify-content-between mx-0 px-0',
      columns: [
        {type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-3 px-5'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-7'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-7'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-7'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'},
        {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'}
      ]
    };

    this.resultsListSkeleton = {
      rowClass: ' row item mx-0 px-0 pt-25 pb-25 justify-content-between row-border-bottom',
      rows: Array(30).fill(resultsListRow)
    };

    this.resultsListHeaderSkeleton = {
      rowClass: ' row item mx-0 px-0 pt-10 pb-10 justify-content-between row-border-top row-border-bottom bg-grey-100',
      rows: [{
        columns: [
          {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-3'},
          {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-7'},
          {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-7'},
          {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-7'},
          {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'},
          {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'}
        ]
      }]
    }

    this.loading = true;
    this.projectDetailsSubscription = this.pageService.projectDetails.subscribe((project: ProjectModel) => {
      if (project) {
        this.orders = this.ordersService.getCollectionHandler().setFilter('project.projectno eq '+project._id+' and status ne CANCELED');
        this.orders.request().then((res: any) => {
          res.forEach((el: OrderModel) => {
            el.items.forEach((item:LineItemModel)=>{
              item['orderno'] = el._id;
              this.projectItems.push(item);
            });
          });
          this.loading = false;
        });
      }
    });
  }

  ngOnDestroy() {
    this.projectDetailsSubscription.unsubscribe();
  }
  
}
