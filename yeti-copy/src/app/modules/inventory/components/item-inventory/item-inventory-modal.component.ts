import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { ItemsService } from '../../services/items.service';
import { ItemPoModalComponent } from '../item-po-modal/item-po-modal.component';
import { ItemPkModalComponent } from '../item-pk-modal/item-pk-modal.component';
import { ItemSoModalComponent } from '../item-so-modal/item-so-modal.component';

@Component({
  selector: 'app-item-inventory',
  templateUrl: './item-inventory-modal.component.html',
  styleUrls: ['./item-inventory-modal.component.scss']
})
export class ItemInventoryModalComponent implements OnInit {

  columns: string[] = ['location', 'available', 'qtyoh', 'qtyso', 'qtypk', 'qtypo'];
  itemInventories: any;
  errorMessage: string;
  loading: boolean;

  constructor(private dialogRef: MatDialogRef<ItemInventoryModalComponent>, @Inject(MAT_DIALOG_DATA) public itemId, private itemsService: ItemsService,
              private dialog: MatDialog) { }

  ngOnInit() {
    this.loading = true;
    this.itemsService.getInventory(this.itemId).toPromise().then((response: any) => {
      this.itemInventories = response;
    }).catch(res => {
      this.errorMessage = res.error?.message ? res.error.message : 'Customer could not be updated. Try again later.';
    }).finally(() => {
      this.loading = false;
    });
  }

  close() {
    this.dialogRef.close();
  }

  openSoModal(location: string) {
    this.dialog.open(ItemSoModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '900px',
      data: { itemId: this.itemId, location }
    });
  }

  openPkModal(location: string) {
    this.dialog.open(ItemPkModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '980px',
      data: { itemId: this.itemId, location }
    });
  }

  openPoModal(location: string) {
    this.dialog.open(ItemPoModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '980px',
      data: { itemId: this.itemId, location }
    });
  }
}
