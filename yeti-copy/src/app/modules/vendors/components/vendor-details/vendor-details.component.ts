import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CountriesService } from '../../../../shared/services';
import { MatDialog } from '@angular/material/dialog';
import { MatSelectChange } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';

import { VendorModel, VendorStatusModel } from '../../models';
import { Country } from '../../../../shared/interfaces';
import { VendorsService, VendorStatusService } from '../../services';
import { VendorEditPurchasingComponent } from './vendor-edit-purchasing/vendor-edit-purchasing.component';
import { VendorEditSettingsComponent } from './vendor-edit-settings/vendor-edit-settings.component';
import { VendorEditBasicInfoComponent } from './vendor-edit-basic-info/vendor-edit-basic-info.component';
import { VendorGroupsService } from '../../services/vendor-groups.service';
import { AuthService } from '../../../../core/services';

@Component({
  selector: 'app-vendor-details',
  templateUrl: './vendor-details.component.html',
  styleUrls: ['./vendor-details.component.scss']
})
export class VendorDetailsComponent implements OnInit {

  private _vendor: VendorModel;
  @Input() set vendor(value: VendorModel | undefined | null) {
    this._vendor = value;
    this.loading = !value;
  }
  get vendor(): VendorModel {
    return this._vendor;
  }

  @Output() updated: EventEmitter<VendorModel> = new EventEmitter();

  loading: boolean;
  countries: Country[];
  showMidColumn = false;
  vendorStatusList: VendorStatusModel[];


  constructor(private vendorGroupService: VendorGroupsService, private route: ActivatedRoute, private countriesService: CountriesService,
              private router: Router, private vendorsService: VendorsService, private dialog: MatDialog, private snackBar: MatSnackBar,
              private vendorStatusService: VendorStatusService,  public authService: AuthService) {}

  ngOnInit() {
    forkJoin([
      of(this.countriesService.getCountries()).pipe((tap((countries) => this.countries = countries))),
      this.vendorStatusService.getStatuses().pipe(tap((statuses) => this.vendorStatusList = statuses))
    ]).toPromise().catch(() => {
      this.snackBar.open('Cannot fetch vendor details', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    });
  }

  statusChanged(event: MatSelectChange) {
    this.loading = true;
    this.vendor.status = event.value;
    this.vendorsService.update(this.vendor).toPromise().then((vendor: VendorModel) => {
      this._vendor = vendor ;
      this.updated.emit(this.vendor);
      this.loading = false;
      this.snackBar.open('Vendor was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch(() => {
      this.snackBar.open('Vendor could not be updated.Try again later', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
    }).finally(() => this.loading = false);
  }


  editBasicInfo() {
    const dialogRef = this.dialog.open(VendorEditBasicInfoComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {vendor: this.vendor}
    });

    dialogRef.afterClosed().subscribe((vendor?: VendorModel | undefined) => {
      if (vendor instanceof VendorModel) {
        this._vendor = vendor;
        this.updated.emit(this.vendor);
      }
    });
  }

  editVendorSettings() {
    const dialogRef = this.dialog.open(VendorEditSettingsComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {vendor: this.vendor}
    });

    dialogRef.afterClosed().subscribe((vendor?: VendorModel | undefined) => {
      if (vendor instanceof VendorModel) {
        this._vendor = vendor;
        this.updated.emit(this.vendor);
      }
    });
  }

  editVendorPurchasingSettings() {
    const dialogRef = this.dialog.open(VendorEditPurchasingComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {vendor: this.vendor}
    });

    dialogRef.afterClosed().subscribe((vendor?: VendorModel | undefined) => {
      if (vendor instanceof VendorModel) {
          this._vendor = vendor;
          this.updated.emit(this.vendor);
      }
    });
  }

  goToStatementPreview(vendor) {
    const url = this.router.createUrlTree(['/', 'print', 'preview'], { queryParams: { resource: 'reports', identifier: 'vendor-statement', vendno: vendor._id } });
    window.open(url.toString(), '_blank');
  }
}
