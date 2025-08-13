import { Component, OnInit, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';

import { AuthService } from 'src/app/core/services';
import { PurchaseOrdersService } from 'src/app/modules/purchasing/services/purchase-orders.service';

@Component({
  selector: 'app-item-po-modal',
  templateUrl: './item-po-modal.component.html'
})
export class ItemPoModalComponent implements OnInit {

  tableColumns: string[] = ['ponumber', 'vendname', 'podate', 'location', 'qtyorder', 'itemcomplete', 'eta', 'comments'];
  errorMessage: string;
  purchaseOrders: any;
  loading: boolean;

  constructor(private dialogRef: MatDialogRef<ItemPoModalComponent>, @Inject(MAT_DIALOG_DATA) public data, private poService: PurchaseOrdersService,
              private dialog: MatDialog, public authService: AuthService) { }

  ngOnInit() {
    this.loading = true;
    this.poService.getItemPo(this.data.itemId, this.data.location).toPromise().then((response: any) => {
      this.purchaseOrders = response;
    }).catch(res => {
      this.errorMessage = res.error?.message ? res.error.message : 'There was an error. Try again later.';
    }).finally(() => {
      this.loading = false;
    });
  }

  close() {
    this.dialogRef.close();
  }

  closeAllModals() {
    this.dialog.closeAll();
  }
}
