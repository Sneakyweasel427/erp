import { Component, OnInit, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';

import { AuthService } from 'src/app/core/services';
import { OrdersService } from 'src/app/modules/sales/services';

@Component({
    selector: 'app-item-so-modal',
    templateUrl: './item-so-modal.component.html'
})
export class ItemSoModalComponent implements OnInit {

    tableColumns: string[] = ['rank','date', 'order', 'status', 'qty', 'custno', 'custname', 'expshiptime'];
    errorMessage: string;
    itemOrders: any;
    loading: boolean;

    constructor(private dialogRef: MatDialogRef<ItemSoModalComponent>, @Inject(MAT_DIALOG_DATA) public data, private ordersService: OrdersService,
                public authService: AuthService, private dialog: MatDialog) { }

    ngOnInit() {
        this.loading = true;
        this.ordersService.getItemSo(this.data.itemId, this.data.location).toPromise().then((response: any) => {
            this.itemOrders = response;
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
