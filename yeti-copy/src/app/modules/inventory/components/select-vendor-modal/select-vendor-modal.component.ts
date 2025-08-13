import { Component, OnInit, Inject, EventEmitter, Output } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { VendorModel } from 'src/app/modules/vendors/models';

interface ModalData {
  vendors: VendorModel[];
}

@Component({
  selector: 'app-select-vendor-modal',
  templateUrl: './select-vendor-modal.component.html',
  styleUrls: ['./select-vendor-modal.component.scss']
})
export class SelectVendorModalComponent {
  vendorColumns: string[] = ['vendname', 'id', 'address.city', 'address.state', 'address.country'];

  @Output() select = new EventEmitter<VendorModel>();

  constructor(
    private dialogRef: MatDialogRef<SelectVendorModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ModalData,
  ) { }


  selectVendor(vendor: VendorModel) {
    this.select.emit(vendor);
    this.close();
  }

  close() {
    this.dialogRef.close();
  }
}
