import { Component, Inject, OnInit} from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UntypedFormArray } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { lastValueFrom } from 'rxjs';

import { OrderModel } from '../../../../../sales/models';
import { OrderFormsService } from '../../../../../sales/forms/order-forms.service';
import { ShipmentItemModel, ShipmentModel } from '../../../../models/shipment.model';
import { WarehouseOrdersService } from '../../../../services/warehouse-orders.service';
import { WarehouseFormsService } from '../../../../forms/warehouse-forms.service';
import { ShipmentsService } from '../../../../services/shipments.service';


interface ModalData {
  order: OrderModel;
}

interface PayloadItem {
  itemno: string;
  lineno: string;
  location: string;
  qtybackord: number;
  qtytoship: number;
}

@Component({
  selector: 'app-order-items-packing',
  templateUrl: './order-items-packing.component.html',
  styleUrls: ['./order-items-packing.component.scss']
})
export class OrderItemsPackingComponent implements OnInit {
  loading: boolean;
  errorMessage: string;

  order: OrderModel;
  shipmentItems: ShipmentItemModel[] = [];
  formShipUnits: FormGroupTyped<Partial<ShipmentModel>>;
  constructor(private dialogRef: MatDialogRef<OrderItemsPackingComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private orderFormsService: OrderFormsService, private warehouseOrdersService: WarehouseOrdersService, private shipmentsService: ShipmentsService,
              private snackBar: MatSnackBar, private warehouseFormsService: WarehouseFormsService) { }

  ngOnInit() {
    this.loading = true;
    this.formShipUnits = this.warehouseFormsService.getShipUnitsForm();

    const orderId = this.modalData.order instanceof OrderModel ? this.modalData.order._id : this.modalData.order;
    lastValueFrom(this.warehouseOrdersService.getWarehouseOrder(orderId, {lock: 'true'})).then((order) => {
      this.order = order;
      this.order.items.forEach((item) => {
        const shipmentItem = new ShipmentItemModel();
        shipmentItem.comments = item.comments;
        shipmentItem.description = item.description;
        shipmentItem.discamt = item.discamt;
        shipmentItem.discper = item.discper;
        shipmentItem.extprice = item.extprice;
        shipmentItem.factor = item.factor;
        shipmentItem.instructions = item.instructions;
        shipmentItem.itemnet = item.itemnet;
        shipmentItem.itemno = item.itemno;
        shipmentItem.lineno = item.lineno;
        shipmentItem.location = item.location;
        shipmentItem.pricelist = item.pricelist;
        shipmentItem.priceover = item.priceover;
        shipmentItem.qtybackord = item.qtybackord;
        shipmentItem.qtytoship = item.qtybackord;
        shipmentItem.stockitem = item.stockitem;
        shipmentItem.unitprice = item.unitprice;
        shipmentItem.uom = item.uom;

        this.shipmentItems.push(shipmentItem);
      });
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error?.message ? res.error.message : 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  cancel() {
    this.warehouseOrdersService.getWarehouseOrder(this.order._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

  save() {
    this.loading = true;
    const shipmentItems: PayloadItem[] = [];
    this.shipmentItems.forEach((item) => {
      let qtyInBoxes = 0;
      (this.formShipUnits.get('shipunits') as UntypedFormArray).controls.forEach((ctrl) => {
        (ctrl.get('items') as UntypedFormArray).controls.forEach((itemCtrl) => {
          if (itemCtrl.get('itemno').value === item.itemno && itemCtrl.get('lineno').value === item.lineno) {
            qtyInBoxes += itemCtrl.get('qty').value;
          }
        });
      });
      const shipmentItem: PayloadItem = {
        itemno: item.itemno,
        lineno: item.lineno,
        location: item.location,
        qtybackord: item.qtybackord - qtyInBoxes,
        qtytoship: qtyInBoxes
      };

      if (shipmentItem.qtytoship > 0) {
        shipmentItems.push(shipmentItem);
      }
    });

    const payload = {
      ordno: this.order._id,
      items: shipmentItems,
      ...this.formShipUnits.value
    };

    this.shipmentsService.create(payload).toPromise().then((shipment: ShipmentModel) => {
      this.dialogRef.close(shipment);
      this.snackBar.open('Order was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Order could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

}
