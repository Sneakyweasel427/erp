import { Component, Inject, OnInit } from '@angular/core';
import {MatDialogRef, MAT_DIALOG_DATA, MatDialog} from '@angular/material/dialog';

import { PurchaseOrderModel } from '../../../models/purchase-order.model';
import {ItemInventoryModalComponent} from '../../../../inventory/components/item-inventory/item-inventory-modal.component';

interface ModalData {
    purchaseOrder: PurchaseOrderModel;
}
@Component({
    selector: 'app-po-items-preview',
    templateUrl: './items-preview.component.html',
    styleUrls: ['./items-preview.component.scss']
})
export class POItemsPreviewComponent implements OnInit {

    purchaseOrder: PurchaseOrderModel;

    constructor(private dialogRef: MatDialogRef<POItemsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private dialog: MatDialog) { }

    ngOnInit(): void {
        this.purchaseOrder = this.modalData.purchaseOrder;
    }

    cancel(): void {
        this.dialogRef.close();
    }

  openItemInventoryModal(itemId: string): void {
    this.dialog.open(ItemInventoryModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '800px',
      data: itemId
    });
  }
}
