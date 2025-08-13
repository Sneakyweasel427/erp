import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { ItemLocationModel, ItemModel } from '../../../inventory/models';
import { ItemInventoryModalComponent } from '../../../inventory/components/item-inventory/item-inventory-modal.component';
import { ItemsService } from 'src/app/modules/inventory/services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ItemBuilderModalComponent } from 'src/app/modules/inventory/components/item-builder-modal/item-builder-modal.component';
import { lastValueFrom } from 'rxjs';

interface StatusDetails {
  _id: string;
  tooltip: string;
  matIcon: string;
  cssColorClass: string;
}

@Component({
  selector: 'app-order-line-item-form',
  templateUrl: './order-line-item-form.component.html',
  styleUrls: ['./order-line-item-form.component.scss']
})
export class OrderLineItemFormComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() itemLocations: ItemLocationModel[];

  @Output() remove = new EventEmitter<void>();
  @Output() replace = new EventEmitter<ItemModel>();

  showLeadTimeInput: boolean;
  showCommentsInput: boolean;
  showInstructionsInput: boolean;
  statusDetails: StatusDetails;

  constructor(private dialog: MatDialog, private itemsService: ItemsService, private snackBar: MatSnackBar) { }

  ngOnInit(): void {
    this.showLeadTimeInput = !!this.formGroup.get('leadtime').value.length;
    this.showCommentsInput = !!this.formGroup.get('comments').value.length;
    this.showInstructionsInput = !!this.formGroup.get('instructions').value.length;
    this.updateStatus();
  }

  updateStatus() {
    this.statusDetails = this.getStatusDetails();
    if (this.statusDetails._id !== 'pending' && this.statusDetails._id !== 'partial' && this.statusDetails._id !== 'unknown') {
      this.formGroup.disable({emitEvent: false});
    }
  }

  openItemInventoryModal(itemId: string): void {
    this.dialog.open(ItemInventoryModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '700px',
      data: itemId
    });
  }

  onCustomise() {
    const startFrom = new ItemModel().hydrate({
      _id: this.formGroup.get('itemno').value,
      type: 'GENERIC',
      cookbookid: this.formGroup.get('cookbookid').value
    });

    const builderDialog = this.dialog.open(ItemBuilderModalComponent, {
      panelClass: ['dialog-size-large', 'full-width-content'],
      disableClose: true,
      data: { startFrom, pricelist: this.formGroup.get('pricelist').value }
    });

    lastValueFrom(builderDialog.afterClosed()).then((item?: ItemModel) => {
      if (item) { this.replace.emit(item); }
    });
  }

  onRemove() {
    this.remove.emit();
    this.updateStatus();
  }

  getStatusDetails(): StatusDetails {
    let status: StatusDetails;

    switch (true) {
      case (this.formGroup.value.qtyshipped === 0 && this.formGroup.value.qtybackord === 0 && this.formGroup.value.qtypacking === 0):
        status = { _id: 'canceled',  tooltip: 'Cancel', cssColorClass: 'text-primary', matIcon: 'cancel' }; break;
      case (this.formGroup.value.qtybackord > 0 && (this.formGroup.value.qtyshipped > 0 || this.formGroup.value.qtypacking > 0)):
        status = { _id: 'partial', tooltip: 'Partial', cssColorClass: 'text-success', matIcon: 'pending' }; break;
      case (this.formGroup.value.qtybackord === 0 && this.formGroup.value.qtypacking > 0):
        status = { _id: 'packing', tooltip: 'Packing', cssColorClass: 'text-warn', matIcon: 'inventory_2' }; break;
      case (this.formGroup.value.qtyshipped === 0 && this.formGroup.value.qtybackord > 0):
        status = { _id: 'pending', tooltip: 'Pending', cssColorClass: 'text-success', matIcon: 'pending' }; break;
      case (this.formGroup.value.qtybackord === 0):
        status = { _id: 'complete', tooltip: 'Complete', cssColorClass: 'text-success', matIcon: 'check_circle' }; break;
      default:
        status = { _id: 'unknown', tooltip: 'Unknown Status', cssColorClass: 'text-primary', matIcon: 'help' };
    }

    return status;
  }

  calculateLeadTime() {
    const control = this.formGroup.get('leadtime');
    control.setValue('Calculating lead time...');
    control.disable();

    const qty = this.formGroup.value.lineno ? this.formGroup.value.qtybackord : this.formGroup.value.qtyorder;
    this.itemsService.getLeadTime(this.formGroup.value.itemno, this.formGroup.value.location, qty).toPromise().then(response => {
      const leadtimes = [];
      response.leadtime.forEach(el => leadtimes.push(el.qty ? `Qty: ${el.qty}, ${el.message}` : el.message));
      control.setValue(leadtimes.join(' / '));
    }).catch(e => {
      console.error(e);
      control.setValue('');
      this.snackBar.open('There was an error calculating the lead time.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white'] });
    }).finally(() => {
      control.enable();
    });
  }
}
