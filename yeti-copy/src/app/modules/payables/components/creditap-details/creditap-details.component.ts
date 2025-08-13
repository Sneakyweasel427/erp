import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, lastValueFrom, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ConfirmActionComponent } from '../../../../shared/components/confirm-action/confirm-action.component';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { CreditApModel } from '../../models/creditsap.model';
import { CreditApService } from '../../services/creditsap.service';
import { CreditApEditDistributionComponent } from './creditap-edit-distribution/creditap-edit-distribution.component';
import { VendorsService } from '../../../vendors/services';
import { VendorModel } from '../../../vendors/models';
import { CountriesService } from '../../../../shared/services';
import { PrintService } from '../../../print/services/print.service';
import { AuthService } from '../../../../core/services';
import { ItemLocationModel } from '../../../inventory/models';
import { LocationsService } from '../../../inventory/services';
import { CreditsApEditBasicInfoComponent } from './creditsap-edit-basic-info/creditsap-edit-basic-info.component';
import { Country } from '../../../../shared/interfaces';

@Component({
  selector: 'app-creditap-details',
  templateUrl: './creditap-details.component.html',
  styleUrls: ['./creditap-details.component.scss']
})

export class CreditApDetailsComponent implements OnInit {

  private _credit: CreditApModel;
  @Input() set credit(value: CreditApModel | undefined | null) {
    this._credit = value;
    this.loading = !value;
    if (value instanceof CreditApModel) {
      if (!this.vendor) { this.prepareVendor(); }
      this.prepareRemitLocation(this._credit.remitto);
    }
  }

  get credit(): CreditApModel {
    return this._credit;
  }

  @Output() updated: EventEmitter<CreditApModel> = new EventEmitter();

  loading: boolean;
  showMidColumn: boolean;
  printTemplates: any[];

  vendor: VendorModel;
  countries: Country[];
  remitLocation: ItemLocationModel;

  constructor(private router: Router, private dialog: MatDialog, private snackBar: MatSnackBar, private countriesService: CountriesService,
              private creditService: CreditApService, private vendorsService: VendorsService, private locationsService: LocationsService,
              public authService: AuthService) {}

  ngOnInit() {
    forkJoin([
      this.creditService.getCreditApSettings().pipe(tap((settings: any) => this.printTemplates = settings.printTemplates)),
      of(this.countriesService.getCountries()).pipe(tap((countries) => this.countries = countries))
    ]).toPromise().catch((res) => {
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  private prepareVendor() {
    this.vendorsService.getVendor(this.credit.vendno).toPromise().then((vendor) => this.vendor = vendor);
  }

  private prepareRemitLocation(remitTo: string) {
    lastValueFrom(this.locationsService.getLocations()).then((itemLocations) => {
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

  openCreditEditModal() {
    const dialogRef = this.dialog.open(CreditsApEditBasicInfoComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {credit: this.credit}
    });

    dialogRef.afterClosed().subscribe((credit?: CreditApModel | undefined) => {
      if (credit) {
        this._credit = credit;
        this.updated.emit(this.credit);
      }
    });
  }

  openCreditDistributionModal() {
    const dialogRef = this.dialog.open(CreditApEditDistributionComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: {credit: this.credit}
    });

    dialogRef.afterClosed().subscribe((credit?: CreditApModel | undefined) => {
      if (credit) {
        this._credit = credit;
        this.updated.emit(this.credit);
      }
    });
  }

  showDeleteCreditModal() {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Delete Credit',
        pattern: 'delete',
        patternLabel: 'Type "delete" to confirm'
      },
      disableClose: true
    });
    dialogRef.afterClosed().subscribe((confirmed) => {
        if (confirmed) {
          this.creditService.deleteCredit(this.credit).toPromise()
            .then(() => {
              this.snackBar.open('Credit AP was deleted successfully.', '', {duration: 3000, panelClass: ['bg-success', 'text-white']});
              this.router.navigate([`payables/creditsap/list`]);
            })
            .catch(() => this.snackBar.open('Credit AP could not be removed.', '', {duration: 3000, panelClass: ['bg-error', 'text-white']}));
        }
      });
  }

  showPostCreditModal() {
    const dialogRef = this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        header: 'Post Credit',
        content: '<span class="fs-18">Are you sure you want to post this bill?</span>',
        panelClass: 'dialog-size-small',
        buttons: [
          { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
          { text: 'Yes', color: 'accent', handler: () => dialogRef.close() }
        ]
      }
    });
    dialogRef.afterClosed().subscribe((credit?: CreditApModel | undefined) => {
        if (credit) {
          this.loading = true;
          this.creditService.postCreditAp(this.credit._id).toPromise().then((res) => {
            this._credit = res;
            this.updated.emit(this.credit);
            this.snackBar.open('Credit was posted successfully.', '', {duration: 3000, panelClass: ['bg-success', 'text-white']});
          }).catch(() => this.snackBar.open('Credit could not be posted.', '', {duration: 3000, panelClass: ['bg-error', 'text-white']}));
        }
      });
  }
}
