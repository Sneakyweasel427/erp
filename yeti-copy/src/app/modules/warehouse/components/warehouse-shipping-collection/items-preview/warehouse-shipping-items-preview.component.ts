import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { OrderModel } from '../../../../sales/models';
import { ShipmentModel } from '../../../models/shipment.model';

interface ModalData {
  shipment: OrderModel | ShipmentModel;
  type: string;
}

@Component({
  selector: 'app-warehouse-shipping-items-preview',
  templateUrl: './warehouse-shipping-items-preview.component.html'
})
export class WarehouseShippingItemsPreviewComponent implements OnInit {

  shipment: OrderModel | ShipmentModel;
  type: string;

  constructor(private dialogRef: MatDialogRef<WarehouseShippingItemsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData) { }

  ngOnInit(): void {
    this.shipment = this.modalData.shipment;
    this.type = this.modalData.type;
  }

  cancel(): void {
    this.dialogRef.close();
  }

}
