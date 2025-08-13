import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subscription } from 'rxjs';

import { OrderModel } from '../../../../sales/models';
import { ShipmentModel } from '../../../models/shipment.model';
import { AuthService } from '../../../../../core/services';
import { CountriesService } from '../../../../../shared/services';
import { WarehouseOrderDetailsService } from '../order-details.service';
import { WarehouseOrdersService } from '../../../services/warehouse-orders.service';
import { OrdersService } from '../../../../sales/services';
import { ShippingService } from '../../../services/shipping.service';

import { ItemInventoryModalComponent } from '../../../../inventory/components/item-inventory/item-inventory-modal.component';
import { ConfirmActionComponent } from '../../../../../shared/components/confirm-action/confirm-action.component';
import { OrderAddCreditCardComponent } from '../../../../sales/components/order-details/order-add-credit-card/order-add-credit-card.component';
import { OrderEditBasicInfoComponent } from '../../../../sales/components/order-details/order-edit-basic-info/order-edit-basic-info.component';
import { OrderItemsEditComponent } from '../../../../sales/components/order-details/order-items-edit/order-items-edit.component';
import { DialogComponent } from '../../../../../shared/components/dialog/dialog.component';
import { OrderItemsPackingComponent } from './order-items-packing/order-items-packing.component';

@Component({
  selector: 'app-warehouse-order-information',
  templateUrl: './order-information.component.html',
  styleUrls: ['./order-information.component.scss']
})
export class OrderInformationComponent implements OnInit, OnDestroy {

  loading: boolean;
  order: OrderModel;
  orderDetailsSubscription: Subscription;

  showMoreReps: boolean;
  showMidColumn: boolean;

  saleRepsCommissionType: string;

  _currentDateTime: number;

  printPickingSlip: boolean;
  printTemplates: any[];

  constructor(private router: Router, public authService: AuthService, public countriesService: CountriesService,
              private pageService: WarehouseOrderDetailsService, private warehouseOrdersService: WarehouseOrdersService, private dialog: MatDialog,
              private snackBar: MatSnackBar, private ordersService: OrdersService, private shippingService: ShippingService) { }

  ngOnInit() {
    this.loading = true;
    this._currentDateTime = (new Date().valueOf()) / 1000;
    this.orderDetailsSubscription = this.pageService.orderDetails.subscribe((order: OrderModel) => {
      if (order) {
        this.order = order;
        this.ordersService.getOrderSettings().toPromise().then((orderSettings) =>  {
            this.saleRepsCommissionType = orderSettings.saleRepsCommissionType;
            this.printTemplates = orderSettings.printTemplates;
            this.loading = false;
        }).catch((res) => {
          this.snackBar.open(res.error.message || 'There was an error retrieving print templates', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
        });
      }
    });
  }

  ngOnDestroy() {
    this.orderDetailsSubscription.unsubscribe();
  }

  _timeIsPassed(time) {
    return time > this._currentDateTime;
  }

  openItemInventoryModal(itemId: string): void {
    this.dialog.open(ItemInventoryModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '700px',
      data: itemId
    });
  }

  mapTableData(tableData, firstFiveOnly) {
    if (firstFiveOnly) {
      return tableData.slice(0, 5);
    }

    return tableData;
  }

  _hasEdit(shipment: ShipmentModel) {
    return this.authService.isAllowed('warehouse-orders.methods.update');
  }

  _hasStatusOpen(order: OrderModel) {
    if (order.state === 'OPEN') {
      return true;
    }
  }

  _hasStatusPacking(order: OrderModel) {
    if (order.state === 'PACKING') {
      return true;
    }
  }

  _hasPrint(shipment: ShipmentModel){
    return true;
  }

  // goToPrintPreview(template: string) {
  //   const url = this.router.createUrlTree(['/', 'print', 'preview'], { queryParams: { resource: 'orders', identifier: this.order._id, template} });
  //   window.open(url.toString(), '_blank');
  // }

  openOrderEditBasicInfoModal() {
    const dialogRef = this.dialog.open(OrderEditBasicInfoComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: { order: this.order }
    });

    dialogRef.afterClosed().subscribe((order?: OrderModel | undefined) => {
      if (order) {
        this.order = order;
        this.pageService.orderDetails.next(this.order);
      }
    });
  }

  openOrderEditItems() {
    const dialogRef = this.dialog.open(OrderItemsEditComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: { order: this.order }
    });

    dialogRef.afterClosed().subscribe((order?: OrderModel | undefined) => {
      if (order) {
        this.order = order;
        this.pageService.orderDetails.next(this.order);
      }
    });
  }

  openNewCreditCardModal() {
    const dialogRef = this.dialog.open(OrderAddCreditCardComponent, {
      disableClose: true,
      data: { order: this.order }
    });

    dialogRef.afterClosed().subscribe((order?: OrderModel | undefined) => {
      if (order) {
        this.order = order;
        this.pageService.orderDetails.next(this.order);
      }
    });
  }

  removeCreditCard() {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      disableClose: true,
      data: {
        header: 'Delete card',
        pattern: 'delete',
        patternLabel: 'Type "delete" to delete this card'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.ordersService.deleteOrderCreditCard(this.order._id).toPromise()
          .then((order?: OrderModel | undefined) => {
            if (order) {
              this.order = order;
              this.pageService.orderDetails.next(this.order);
            }
            this.snackBar.open('Credit Card was deleted successfully.', '', { duration: 3000 });
          })
          .catch((res: any) => this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000 }));
      }
    });
  }

  showUpdateToPackingDialog(templateRef) {
    this.printPickingSlip = true;
    this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        header: 'Confirm Status Update',
        content: templateRef,
        panelClass: 'dialog-size-small',
        buttons: [
          { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
          { text: 'Yes', color: 'accent', handler: () => {
              this.loading = true;
              this.shippingService.pack(this.order).toPromise().then((res) => {
                this.pageService.orderDetails.next(res);
                if (this.printPickingSlip) {
                  const url = this.router.createUrlTree(['/', 'print', 'preview'], {queryParams: {resource: 'orders', identifier: this.order._id, template: 'picking-slip'}});
                  window.open(url.toString(), '_blank');
                }
              }).catch(e => {
                this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white']});
              }).finally(() => this.loading = false);
            }
          }
        ]
      }
    });
  }

  showRevertFromPackingDialog() {
    this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        header: 'Revert Order from Packed',
        content: '<span class="fs-18">Are you sure you want to revert this order\'s status from Packing?</span>',
        panelClass: 'dialog-size-small',
        buttons: [
          { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
          { text: 'Yes', color: 'accent', handler: () => {
              this.loading = true;
              this.shippingService.unpack(this.order).toPromise().then((res) => {
                this.pageService.orderDetails.next(res);
              }).catch(e => {
                this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white']});
              }).finally(() => this.loading = false);
            }
          }
        ]
      }
    });
  }

  showUpdateToPackedDialog() {
    const dialogRef = this.dialog.open(OrderItemsPackingComponent, {
        panelClass: 'dialog-size-large',
        disableClose: true,
        data: {order: this.order}
      }
    );
    dialogRef.afterClosed().subscribe((shipment?: ShipmentModel | undefined) => {
      if (shipment) {
        this.router.navigate(['/', 'warehouse', 'shipping', 'shipments', shipment._id]);
      }
    });
  }

}
