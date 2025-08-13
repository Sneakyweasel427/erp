import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ReturnModel } from '../../../../models/return.model';
import { SettingsModel } from '../../../../models/settings.model';
import { ShipmentMethodModel } from '../../../../../customers/models';
import { Country } from '../../../../../../shared/interfaces';
import { ReturnFormsService } from '../../../../forms/return-forms.service';
import { ReturnsService } from '../../../../services/returns.service';
import { CountriesService } from '../../../../../../shared/services';
import { ShipmentMethodsService } from '../../../../../customers/services';
import { LocationsService } from '../../../../../inventory/services';
import { ItemLocationModel } from '../../../../../inventory/models';
import { InvoiceModel } from '../../../../../receivables/models';
import { ReceivablesService } from '../../../../../receivables/services';

interface ModalData {
  rma: ReturnModel | string;
  invoice: InvoiceModel | string;
}

@Component({
  selector: 'app-return-edit-basic-info',
  templateUrl: './return-edit-basic-info.component.html'
})
export class ReturnEditBasicInfoComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  rma: ReturnModel;
  invoice: InvoiceModel;
  rmaTypes: SettingsModel['types'];
  freightCharges: SettingsModel['freightcharges'];
  statuses: SettingsModel['statuses'];
  countries: Country[];
  shipMethods: ShipmentMethodModel[];
  locations: ItemLocationModel[];

  formBasicInfo: FormGroupTyped<Partial<ReturnModel>>;
  formPickup: FormGroupTyped<Partial<ReturnModel>>;

  constructor(private dialogRef: MatDialogRef<ReturnEditBasicInfoComponent>, private rmaFormsService: ReturnFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private rmasService: ReturnsService, private snackBar: MatSnackBar, private countriesService: CountriesService, private shipMethodsService: ShipmentMethodsService,
              private locationService: LocationsService, private invoicesService: ReceivablesService) { }

  ngOnInit() {
    this.loading = true;
    this.formBasicInfo = this.rmaFormsService.getBasicInfoForm();
    this.formPickup = this.rmaFormsService.getPickupForm();

    const rmaId = this.modalData.rma instanceof ReturnModel ? this.modalData.rma._id : this.modalData.rma;
    const invoiceId = this.modalData.invoice instanceof InvoiceModel ? this.modalData.invoice._id : this.modalData.invoice;
    forkJoin([
      this.rmasService.getRma(rmaId, {lock: 'true'}).pipe(tap((rma: ReturnModel) => this.rma = rma)),
      this.invoicesService.getInvoice(invoiceId).pipe(tap((invoice: InvoiceModel) => this.invoice = invoice)),
      this.rmasService.getRmaSettings().pipe(tap((settings: SettingsModel) => {
        this.rmaTypes = settings.types;
        this.freightCharges = settings.freightcharges;
        this.statuses = settings.statuses;
      })),
      this.shipMethodsService.getShipmentMethods().pipe(tap((shipments: ShipmentMethodModel[]) => this.shipMethods = shipments)),
      this.locationService.getLocations().pipe(tap((locations: ItemLocationModel[]) => this.locations = locations)),
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
    ]).toPromise().then(() => {
      this.formBasicInfo.patchValue(this.rma);
      this.formPickup.patchValue(this.rma);
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.loading = false;
    });
  }

  save() {
    if (this.formBasicInfo.invalid || this.formPickup.invalid) {
      this.formBasicInfo.markAllAsTouched();
      this.formPickup.markAllAsTouched();
      return;
    }
    if (this.formBasicInfo.get('freightcharges').value === 'CUSTOMER') {
      this.formPickup = this.rmaFormsService.getPickupForm();
    }
    this.loading = true;
    this.rma
      .hydrate(this.formBasicInfo.value)
      .hydrate(this.formPickup.value);
    this.rmasService.update(this.rma).toPromise().then(() => {
      this.dialogRef.close(this.rma);
      this.snackBar.open('Return was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Return could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.rmasService.getRma(this.rma._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

}
