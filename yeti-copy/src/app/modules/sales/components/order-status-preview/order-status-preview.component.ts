import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ShippingStatus } from '../../models/order.model';
import { OrdersService } from '../../services';

interface ModalData {
  orderId: string;
}

@Component({
  selector: 'app-order-status-preview',
  templateUrl: './order-status-preview.component.html'
})
export class OrderStatusPreviewComponent implements OnInit {
  loading: boolean;
  shippingStatus: ShippingStatus[];

  constructor(private dialogRef: MatDialogRef<OrderStatusPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private ordersService: OrdersService, private snackBar: MatSnackBar) { }

  ngOnInit(): void {
    this.loading = true;
    this.ordersService.getOrderShippingStatus(this.modalData.orderId).toPromise().then((response: ShippingStatus[]) => {
      this.shippingStatus = response;
    }).catch((res:any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  getDocumentUrl(status:ShippingStatus){
    switch (status.type) {
        case 'invoice':
            return ['receivables','invoices', status.document];
        case 'order':
            return ['sales','orders',status.document];
        case 'shipment':
            return ['warehouse','shipping','shipments',status.document];
        default:
            return ['/'];
    }
  }

  cancel(): void {
    this.dialogRef.close();
  }

}
