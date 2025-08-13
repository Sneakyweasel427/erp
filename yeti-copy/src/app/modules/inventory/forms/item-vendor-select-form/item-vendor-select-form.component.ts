import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import { VendorModel } from '../../../vendors/models';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { VendorsService } from '../../../vendors/services';
import {Validators} from '@angular/forms';


@Component({
  selector: 'app-item-vendor-select-form',
  templateUrl: './item-vendor-select-form.component.html'
})
export class ItemVendorSelectFormComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() required = true;
  @Output() vendorSelected: EventEmitter<any> = new EventEmitter<any>();

  vendorSearchResults: VendorModel[];
  vendorSearchDialog: MatDialogRef<DialogComponent>;
  searchingVendors: boolean;

  constructor(private snackBar: MatSnackBar, private vendorsService: VendorsService, public dialog: MatDialog) {}

  ngOnInit(): void {
    if (!this.required) {
      this.formGroup.get('vendorid').removeValidators(Validators.required);
      this.formGroup.get('vendorname').removeValidators(Validators.required);
      this.formGroup.get('cost').removeValidators(Validators.required);
      this.formGroup.get('leadtime').removeValidators(Validators.required);
      this.formGroup.get('moq').removeValidators(Validators.required);
    }
  }

  searchForVendors(templateRef, searchValue: string | null) {
    this.searchingVendors = true;
    this.formGroup.get('vendorname').disable();
    this.vendorsService.getCollectionHandler().search(searchValue).then((vendors: VendorModel[]) => {
      if (vendors.length === 1) {
        this.selectVendor(vendors[0]);
      } else {
        this.vendorSearchDialog = this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Select Vendor',
            content: templateRef
          }
        });
        this.vendorSearchResults = vendors;
        this.vendorSearchDialog.afterClosed().toPromise().then(() => this.vendorSearchResults = null);
      }
    }).catch((res: any) => {
      this.snackBar.open(res.error?.messsage || 'There was an error', null, {panelClass: ['bg-accent-600', 'text-white'], duration: 6000});
    }).finally(() => {
      this.searchingVendors = false;
      this.formGroup.get('vendorname').enable();
    });
  }

  selectVendor(vendor: VendorModel) {
    this.formGroup.get('vendorname').setValue(vendor.vendname);
    this.vendorSelected.emit(vendor);
    if (this.vendorSearchDialog) {
      this.vendorSearchDialog.close();
    }
  }

}
