import { Component, OnInit, Input, Output, EventEmitter, SimpleChanges, OnChanges } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators, ValidationErrors } from '@angular/forms';
import { VendorsService } from 'src/app/modules/vendors/services/vendors.service';
import { VendorModel } from 'src/app/modules/vendors/models';
import { MatDialog } from '@angular/material/dialog';
import { SelectVendorModalComponent } from '../select-vendor-modal/select-vendor-modal.component';

interface VendorInfo {
  name: string;
  id: string;
  country: string;
}

@Component({
  selector: 'app-search-vendor-form',
  templateUrl: './search-vendor-form.component.html',
  styleUrls: ['./search-vendor-form.component.scss']
})
export class SearchVendorFormComponent implements OnInit, OnChanges {
  @Input()
  label = 'Search for Vendor';

  @Input()
  showSearchInputErrors: boolean;

  @Input()
  resetSearchInputOnSelect: boolean = false;

  @Output()
  vendorSelected: EventEmitter<VendorInfo> = new EventEmitter();

  form: UntypedFormGroup;
  loading: boolean = false;
  selectedVendorId: string;


  constructor(
    private fb: UntypedFormBuilder,
    private vendorsService: VendorsService,
    private dialog: MatDialog
  ) {

  }

  ngOnInit() {
    this.form = this.fb.group({
      search: ['']
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    const markSearchInputAsTouched = changes &&
      changes.showSearchInputErrors &&
      changes.showSearchInputErrors.currentValue &&
      changes.showSearchInputErrors.currentValue !== changes.showSearchInputErrors.previousValue &&
      this.form;

    if (markSearchInputAsTouched) {
      this.form.get('search').setValidators([this.searchValidator]);
      this.form.get('search').markAllAsTouched();
      this.form.get('search').markAsDirty();
      this.form.get('search').updateValueAndValidity();
    }
  }

  searchValidator = (searchControl: AbstractControl): ValidationErrors => {
    let isValid = true;
    if (this.showSearchInputErrors && !searchControl.value) {
      isValid = false;
    }

    if (this.showSearchInputErrors && !this.selectedVendorId) {
      isValid = false;
    }

    return isValid ? null : { required: true };
  }

  showSelectVendorModal(vendors: VendorModel[]) {
    const dialogRef = this.dialog.open(SelectVendorModalComponent, {
      panelClass: 'dialog-full-height',
      data: { vendors }
    });

    dialogRef.componentInstance.select
      .subscribe((vendor: VendorModel) => {
        this.vendorSelected.emit({ name: vendor.vendname, id: vendor._id, country: vendor.address.country });

        if (this.resetSearchInputOnSelect) {
          this.form.get('search').setValue('');
          return;
        }

        this.selectedVendorId = vendor._id;
        this.form.get('search').setValue(vendor.vendname);
        this.form.get('search').disable();
      });
  }

  searchVendors() {
    this.loading = true;

    this.vendorsService
      .searchVendors(this.form.get('search').value)
      .subscribe((vendors: VendorModel[]) => {
        this.loading = false;
        this.showSelectVendorModal(vendors);
      });
  }

  removeSelectedVendor() {
    this.form.get('search').setValue('');
    this.form.get('search').enable();
    this.vendorSelected.emit({ name: '', id: '', country: '' });
    this.selectedVendorId = '';
  }
}
