import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { VendorGroupModel, VendorModel, VendorStatusModel } from '../../../models';
import { Country } from '../../../../../shared/interfaces';
import { FormsService } from '../../../forms/forms.service';
import { CountriesService } from '../../../../../shared/services';
import { VendorsService, VendorStatusService } from '../../../services';
import { VendorGroupsService } from '../../../services/vendor-groups.service';

interface ModalData {
  vendor: VendorModel | string;
}
@Component({
  selector: 'app-vendor-edit-basic-info',
  templateUrl: './vendor-edit-basic-info.component.html'
})
export class VendorEditBasicInfoComponent implements OnInit {

  formBasicInfo: FormGroupTyped<Partial<VendorModel>>;
  loading: boolean;
  errorMessage: string;

  vendorStatusList: VendorStatusModel[];
  vendorGroups: VendorGroupModel[];
  countries: Country[];
  vendor: VendorModel;

  constructor(private dialogRef: MatDialogRef<VendorEditBasicInfoComponent>, private vendorFormService: FormsService, private countriesService: CountriesService,
              private vendorStatusService: VendorStatusService, private vendorGroupService: VendorGroupsService, private vendorService: VendorsService,
              @Inject(MAT_DIALOG_DATA) private modalData: ModalData, private snackBar: MatSnackBar) {}

  ngOnInit() {
    this.loading = true;

    const vendorId = this.modalData.vendor instanceof VendorModel ? this.modalData.vendor._id : this.modalData.vendor;
    this.formBasicInfo = this.vendorFormService.getBasicInfoForm();

    forkJoin([
      this.vendorService.getVendor(vendorId, {lock: 'true'}).pipe(tap((vendor) => this.vendor = vendor)),
      this.vendorStatusService.getStatuses().pipe(tap((statuses) => this.vendorStatusList = statuses)),
      this.vendorGroupService.getVendorGroups().pipe(tap((vendorGroups) => this.vendorGroups = vendorGroups)),
      of(this.countriesService.getCountries()).pipe((tap((countries) => this.countries = countries))),
    ]).toPromise().then(() => {
      this.formBasicInfo.patchValue(this.vendor);
      this.formBasicInfo.markAllAsTouched();
    }).catch(() => {
      this.snackBar.open('Cannot fetch vendor details', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    }).finally(() => {
      this.loading = false;
    });
  }

  save() {
    if (this.formBasicInfo.invalid) {
      return;
    }
    this.loading = true;
    this.vendor.hydrate(this.formBasicInfo.value);

    this.vendorService.update(this.vendor).toPromise().then(() => {
      this.dialogRef.close(this.vendor);
      this.snackBar.open('Vendor was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch(() => {
      this.errorMessage = 'Vendor could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.vendorService.getVendor(this.vendor._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
