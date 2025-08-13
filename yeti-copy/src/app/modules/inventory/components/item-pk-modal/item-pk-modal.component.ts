import { Component, OnInit, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';

import { AuthService } from 'src/app/core/services';
import { ShipmentsService } from '../../../warehouse/services/shipments.service';

@Component({
  selector: 'app-item-pk-modal',
  templateUrl: './item-pk-modal.component.html'
})
export class ItemPkModalComponent implements OnInit {

  tableColumns: string[] = ['statdate', 'ordno', 'shipment', 'status', 'qty', 'custno', 'custname', 'po', 'expshiptime'];
  errorMessage: string;
  itemPk: any;
  loading: boolean;

  constructor(private dialogRef: MatDialogRef<ItemPkModalComponent>, @Inject(MAT_DIALOG_DATA) public data, private shipmentsService: ShipmentsService,
              private dialog: MatDialog, public authService: AuthService) { }

  ngOnInit() {
    this.loading = true;
    this.shipmentsService.getItemPk(this.data.itemId, this.data.location).toPromise().then((response: any) => {
      this.itemPk = response;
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
