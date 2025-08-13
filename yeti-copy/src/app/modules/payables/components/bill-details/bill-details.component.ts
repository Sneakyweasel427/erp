import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { tap } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, of } from 'rxjs';

import { BillModel } from '../../models/bill.model';
import { Country } from '../../../../shared/interfaces';
import { CountriesService } from '../../../../shared/services';
import { VendorModel } from '../../../vendors/models';
import { ItemLocationModel } from '../../../inventory/models';
import { LocationsService } from 'src/app/modules/inventory/services/locations.service';
import { VendorsService } from '../../../vendors/services';
import { BillEditBasicInfoComponent } from './bill-edit-basic-info/bill-edit-basic-info.component';
import { BillEditDistributionComponent } from './bill-edit-distribution/bill-edit-distribution.component';
import { ConfirmActionComponent } from '../../../../shared/components/confirm-action/confirm-action.component';
import { BillsService } from '../../services/bills.service';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { AuthService } from '../../../../core/services';

@Component({
  selector: 'app-bill-details',
  templateUrl: './bill-details.component.html',
  styleUrls: ['./bill-details.component.scss']
})
export class BillDetailsComponent implements OnInit {

  private _bill: BillModel;
  @Input() set bill(value: BillModel | undefined | null) {
    this._bill = value;
    this.loading = !value;

    if (value instanceof BillModel) {
      if (!this.vendor) { this.prepareVendor(); }
      this.prepareRemitLocation(this._bill.remitto);
    }
  }

  get bill(): BillModel {
    return this._bill;
  }

  @Output() updated: EventEmitter<BillModel> = new EventEmitter();

  vendor: VendorModel;
  countries: Country[];
  remitLocation: ItemLocationModel;

  loading: boolean;
  showMidColumn: boolean;
  printTemplates: any[];

  constructor(private router: Router, private vendorsService: VendorsService, private dialog: MatDialog, private snackBar: MatSnackBar,
              private countriesService: CountriesService, private locationsService: LocationsService, private billsService: BillsService,
              public authService: AuthService) {}

  ngOnInit() {
    forkJoin([
      this.billsService.getBillSettings().pipe(tap((settings: any) => this.printTemplates = settings.printTemplates)),
      of(this.countriesService.getCountries()).pipe(tap((countries) => this.countries = countries))
    ]).toPromise().catch((res) => {
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  private prepareVendor() {
    this.vendorsService.getVendor(this.bill.vendno).pipe(tap((vendor) => this.vendor = vendor)).toPromise();
  }

  private prepareRemitLocation(remitTo: string) {
    this.locationsService.getLocations().toPromise().then((itemLocations) => {
      this.remitLocation = itemLocations.find(x => x._id === remitTo);
    });
  }

  getContactPhone() {
    const workPhone = this.vendor.addressbook[0]?.phone.find((p) => p.label === 'work');
    const cellPhone = this.vendor.addressbook[0]?.phone.find((p) => p.label === 'cell');
    return workPhone ? workPhone.value : cellPhone ? cellPhone.value : 'N/A';
  }

  getContactFax() {
    const fax = this.vendor.addressbook[0]?.phone.find((p) => p.label === 'fax');
    return fax ? fax.value : 'N/A';
  }

  openBillEditModal() {
    const dialogRef = this.dialog.open(BillEditBasicInfoComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {bill: this.bill}
    });

    dialogRef.afterClosed().subscribe((bill?: BillModel | undefined) => {
      if (bill) {
        this._bill = bill;
        this.updated.emit(this.bill);
      }
    });
  }

  openBillDistributionModal() {
    const dialogRef = this.dialog.open(BillEditDistributionComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: {bill: this.bill}
    });

    dialogRef.afterClosed().subscribe((bill?: BillModel | undefined) => {
      if (bill) {
        this._bill = bill;
        this.updated.emit(this.bill);
      }
    });
  }

  showDeleteBillModal() {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Delete Bill',
        pattern: 'delete',
        patternLabel: 'Type "delete" to confirm'
      },
      disableClose: true
    });
    dialogRef
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.billsService.deleteBill(this.bill).toPromise()
            .then(() => {
              this.snackBar.open('Bill was deleted successfully.', '', {duration: 3000, panelClass: ['bg-success', 'text-white']});
              this.router.navigate([`payables/bills/list`]);
            })
            .catch(() => this.snackBar.open('Bill could not be removed.', '', {duration: 3000, panelClass: ['bg-error', 'text-white']}));
        }
      });
  }

  showPostBillModal() {
    const dialogRef = this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        header: 'Post Bill',
        content: '<span class="fs-18">Are you sure you want to post this bill?</span>',
        panelClass: 'dialog-size-small',
        buttons: [
          { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
          { text: 'Yes', color: 'accent', handler: () => dialogRef.close() }
        ]
      }
    });
    dialogRef.afterClosed().subscribe((bill?: BillModel | undefined) => {
        if (bill) {
          this.loading = true;
          this.billsService.postBill(this._bill._id).toPromise().then((res) => {
            this._bill = res;
            this.updated.emit(this.bill);
            this.loading = false;
            this.snackBar.open('Bill was posted successfully.', '', {duration: 3000, panelClass: ['bg-success', 'text-white']});
          }).catch(() => this.snackBar.open('Bill could not be posted.', '', {duration: 3000, panelClass: ['bg-error', 'text-white']}));
        }
      });
  }
}
