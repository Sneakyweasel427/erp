import { Component, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

import { ItemInventoryModalComponent } from 'src/app/modules/inventory/components/item-inventory/item-inventory-modal.component';
import { OrderModel } from '../../../models';

interface ModalData {
  order: OrderModel;
}
@Component({
  selector: 'app-order-items-preview',
  templateUrl: './items-preview.component.html'
})
export class OrderItemsPreviewComponent {

  constructor(private dialogRef: MatDialogRef<OrderItemsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private dialog: MatDialog) { }

  openItemInventoryModal(itemId: string): void {
    this.dialog.open(ItemInventoryModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '800px',
      data: itemId
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

}
