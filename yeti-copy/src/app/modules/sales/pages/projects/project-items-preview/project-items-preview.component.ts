import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { LineItemModel, OrderModel, ProjectModel } from '../../../models';
import { OrdersService } from '../../../services';

interface ModalData {
  project: ProjectModel;
}

interface ItemStatusDetails {
  tooltip: string;
  matIcon: string;
  cssColorClass: string;
}

@Component({
  selector: 'app-project-items-preview',
  templateUrl: './project-items-preview.component.html' 
})
export class ProjectItemsPreviewComponent implements OnInit {

  orders:  CollectionHandler<OrderModel>;
  projectItems: LineItemModel[] = [];
  loading: boolean;

  constructor(private dialogRef: MatDialogRef<ProjectItemsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private dialog: MatDialog,
              private ordersService: OrdersService) { }

  ngOnInit(): void {
    this.loading = true;
    this.orders = this.ordersService.getCollectionHandler().setFilter('project.projectno eq '+this.modalData.project._id+' and status ne CANCELED');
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

  cancel(): void {
    this.dialogRef.close();
  }

}
