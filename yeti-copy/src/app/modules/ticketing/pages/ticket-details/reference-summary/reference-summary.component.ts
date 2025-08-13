import { Component, OnInit, Input } from '@angular/core';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { ItemModel } from 'src/app/modules/inventory/models';
import { ItemCostsModalComponent } from 'src/app/modules/inventory/components/item-costs/item-costs-modal.component';
import { ItemInventoryModalComponent } from 'src/app/modules/inventory/components/item-inventory/item-inventory-modal.component';
import { ItemPoModalComponent } from 'src/app/modules/inventory/components/item-po-modal/item-po-modal.component';
import { ItemGalleryComponent } from 'src/app/modules/inventory/components/item-gallery/item-gallery.component';
import { ItemDownloadComponent } from 'src/app/modules/inventory/components/item-download/item-download.component';


@Component({
  selector: 'app-reference-summary',
  templateUrl: './reference-summary.component.html',
  styleUrls: ['./reference-summary.component.scss']
})
export class ReferenceSummaryComponent implements OnInit {

  @Input() id: string;
  @Input() type: string;
  @Input() details: { [key: string]: any };

  images: any[] = [];

  constructor(public dialog: MatDialog) { }

  ngOnInit(): void { 
    if (this.details && this.type == 'items') {
      if( this.details.assets.images.main.length) {
        this.images.push(
          {
              print: true,
              share: true,
              url: this.details.assets.images.main,
              view: true
          });
      }
      this.images = this.images.concat(this.details.assets.images.details,this.details.assets.images.lifestyle).filter(image => image.view === true);
    }
  }

  openNotes(notes, title): void {
    this.dialog.open(DialogComponent, {
      width: '450px',
      data: {
        header: title,
        content: notes
      }
    });
  }

  openItemCostsModal(item: ItemModel): void {
    this.dialog.open(ItemCostsModalComponent, {
      disableClose: true,
      autoFocus: false,
      data: item
    });
  }

  openItemInventoryModal(itemId: string): void {
    this.dialog.open(ItemInventoryModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '650px',
      data: itemId
    });
  }
  openPoModal(itemId): void {
    this.dialog.open(ItemPoModalComponent, {
      disableClose: true,
      autoFocus: false,
      hasBackdrop: true,
      width: '650px',
      data: itemId
    });
  }

  openAssetsModal(item: ItemModel): void {
    this.dialog.open(ItemGalleryComponent, {
      disableClose: true,
      autoFocus: false,
      hasBackdrop: true,
      width: '650px',
      data: {
        id: item._id,
        images: this.images
      }
    });
  }


  openDownloadModal(id): void {
    this.dialog.open(ItemDownloadComponent, {
      disableClose: true,
      autoFocus: false,
      hasBackdrop: true,
      width: '450px',
      data: id
    });
  }

  computeStatus(order) {
    const status = {
      icon: '',
      class: '',
      text: 'N/A'
    };

    if (order.function === 'APPROVED') {
      if (order.type === 'quote') {
        if (Date.now() > order.canceltime * 1000) {
          status.text = 'Expired';
          status.icon = 'icon-cancel';
          status.class = 'text-primary';
        } else {
          status.text = 'Approved';
          status.icon = 'icon-quote';
          status.class = 'text-info';
        }
      } else {
        status.text = 'Approved';
        status.icon = 'icon-pending-circle';
        status.class = 'text-success';
      }
    }
    if (order.function === 'HOLD') {
      status.icon = 'icon-report';
      status.class = 'text-error';
      status.text = 'On Hold';
    }
    if (order.function === 'CANCELED') {
      status.icon = 'icon-cancel';
      status.class = 'text-primary';
      status.text = 'Canceled';
    }
    if (order.function === 'CONVERTED') {
      status.icon = 'icon-check-circle';
      status.class = 'text-info';
      status.text = 'Converted';
    }
    if (order.function === 'PENDING') {
      status.icon = 'icon-check-pending-circle';
      status.class = 'text-warn';
      status.text = 'Pending';
    }
    if (order.function === 'COMPLETE') {
      status.icon = 'icon-check-circle';
      status.class = 'text-success';
      status.text = 'Completed';
    }
    if (order.function === 'PARTSHP') {
      status.icon = 'icon-circle-filled-half';
      status.class = 'text-success';
      status.text = 'Partially shipped';
    }
    if (order.type === 'replacement') {
      status.class = 'text-brown';
    }
    if (order.type === 'quotes') {
      status.class = 'text-info';
    }
    if (order.hasOwnProperty('snoozeUntil') && order.snoozeUntil > Math.floor(Date.now() / 1000)) {
      status.icon = 'icon-clock';
      status.class = 'snoozed';
    }

    return status;
  }

  computeStatusIcon(order) {
    return this.computeStatus(order).icon;
  }
  computeStatusClass(order): any {
    return this.computeStatus(order).class;
  }
  computeStatusText(order) {
    return this.computeStatus(order).text;
  }
  
}
