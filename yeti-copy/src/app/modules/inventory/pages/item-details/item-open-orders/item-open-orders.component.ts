import { Component, OnInit, ViewChild } from '@angular/core';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ItemOpenOrdersModel } from 'src/app/modules/sales/models';
import { OrdersService } from 'src/app/modules/sales/services';
import { SkelethonConfig, SKELETHON_COLUMN_TYPE } from 'src/app/shared/components/skelethon/skelethon.component';
import { ItemModel } from '../../../models';
import { ItemDetailsService } from '../item-details.service';

const tableRow = {
  columnClass: 'justify-content-between mx-0 px-0',
  columns: [
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-6'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4'},
    {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-4'}
  ]
};

@Component({
  selector: 'app-item-open-orders',
  templateUrl: './item-open-orders.component.html',
  styleUrls: ['./item-open-orders.component.scss']
})

export class ItemOpenOrdersComponent implements OnInit {

  @ViewChild(MatSort, {static: true}) matSort: MatSort;
 
  item: ItemModel;
  itemDetailsSubscription: Subscription;
  pageReady: boolean;
  tableData:  MatTableDataSource<ItemOpenOrdersModel>;
  headerSkeletonConfig: SkelethonConfig;
  tableSkeletonConfig: SkelethonConfig;

  constructor(private pageService: ItemDetailsService, private ordersService: OrdersService, private router: Router) { }

  ngOnInit() {
    this.pageReady = false;
    this.prepareSkeletons();
    this.itemDetailsSubscription = this.pageService.itemDetails.subscribe(item => {
      if (item) {
        this.item = item;
        this.ordersService.getOpenOrdersByItem(item._id).subscribe((res:ItemOpenOrdersModel[]) => {
            this.tableData = new MatTableDataSource(res);
            this.tableData.sortingDataAccessor = (item, property) => {
              switch (property) {
                case 'id': return item._id;
                case 'custno': return item.custno;
                case 'custname': return item.custname;
                case 'ponumber': return item.ponumber;
                case 'expshiptime': return item.expshiptime;
                case 'ordtime': return item.ordtime;
                case 'qtybackord': return item.qtybackord;
                case 'location': return item.location;
                default: return item[property];
              }
            };
            this.pageReady = true;
        });
      }
    });
  }

  setSorting(matSort) {
    if (!this.matSort) {
      this.matSort = matSort;
    }
    this.tableData.sort = matSort;
  }

  goToItem(event, id: string) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
          window.open('/sales/orders/' + id, '_blank');
      } else {
        this.router.navigate(['sales','orders',id], {});
      }
    }
  }

  ngOnDestroy() {
    this.itemDetailsSubscription.unsubscribe();
  }

  private prepareSkeletons() {
    return [
      this.headerSkeletonConfig = {
        columnClass: '',
        rowClass: 'mx-0 bg-primary-300 py-3 border-bottom border-primary-600',
        rows: Array(1).fill(tableRow)
      },
      this.tableSkeletonConfig = {
        columnClass: '',
        rowClass: ' mx-0 py-3 border-bottom border-primary-600',
        rows: Array(10).fill(tableRow)
      }
    ];
  }
}
