import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { AbstractControl } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { merge, of, Subscription, map, forkJoin, tap, catchError } from 'rxjs';

import { SettingsModel } from '../../models/settings.model';
import { LineItemModel } from '../../../sales/models';
import { InvoiceModel } from '../../../receivables/models';
import { ReturnModel } from '../../models/return.model';
import { ShipmentMethodModel } from '../../../customers/models';
import { LayoutService } from '../../../../layout/layout.service';
import { ReturnFormsService } from '../../forms/return-forms.service';
import { ReturnsService } from '../../services/returns.service';
import { ReceivablesService } from '../../../receivables/services';
import { Country } from '../../../../shared/interfaces';
import { CountriesService } from '../../../../shared/services';
import { ShipmentMethodsService } from '../../../customers/services';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { ItemLocationModel } from '../../../inventory/models';
import { LocationsService } from '../../../inventory/services';

@Component({
  selector: 'app-return-create',
  templateUrl: './return-create.component.html'
})
export class PageRmaCreateComponent implements OnInit, OnDestroy {

  loading: boolean;
  saving: boolean;
  searching: boolean;

  rmaTypes: SettingsModel['types'];
  freightCharges: SettingsModel['freightcharges'];
  statuses: SettingsModel['statuses'];
  countries: Country[];
  shipMethods: ShipmentMethodModel[];
  locations: ItemLocationModel[];
  invoiceItems: LineItemModel[];
  selectedInvoice: InvoiceModel;

  invoiceSearchResults: InvoiceModel[];
  invoicesSearchDialog: MatDialogRef<DialogComponent>;

  formBasicInfo: FormGroupTyped<Partial<ReturnModel>>;
  formItems: FormGroupTyped<Partial<ReturnModel>>;
  formPickup: FormGroupTyped<Partial<ReturnModel>>;
  formShipUnits: FormGroupTyped<Partial<ReturnModel>>;
  formsChanged: boolean;
  formsChangedSub: Subscription;

  constructor(private layoutService: LayoutService, private router: Router, public dialog: MatDialog, private rmaFormsService: ReturnFormsService,
              private rmasService: ReturnsService, private snackBar: MatSnackBar, private invoicesService: ReceivablesService, private countriesService: CountriesService,
              private shipMethodsService: ShipmentMethodsService, private locationsService: LocationsService, private changeDetectorRef: ChangeDetectorRef) { }

  ngOnInit() {
    this.loading = true;
    this.layoutService.setPageDetails({
      pageTitle: 'New Return'
    });

    this.formBasicInfo = this.rmaFormsService.getBasicInfoForm();
    this.formItems = this.rmaFormsService.getItemsForm();
    this.formPickup = this.rmaFormsService.getPickupForm();
    this.formShipUnits = this.rmaFormsService.getShipUnitsForm();

    this.formsChangedSub = merge(
      this.formBasicInfo.valueChanges,
      this.formItems.valueChanges,
      this.formPickup.valueChanges,
      this.formShipUnits.valueChanges,
    ).subscribe(() => {
      this.formsChanged = true;
    });

    this.formBasicInfo.get('linked.invoice.id').addAsyncValidators((control: AbstractControl) => {
      return this.invoicesService.getInvoice(control.value).pipe(
        map(invoice => {
          if (invoice instanceof InvoiceModel) {
            this.invoiceItems = invoice.items;
            return null;
          } else {
            this.invoiceItems = [];
            return of({invalidInvoice: true});
          }
        }),
        catchError(() => {
          this.invoiceItems = [];
          return of({invoiceItems: true});
        })
      );
    });

    this.fetchFormsRequiredData().then(() => {
      this.loading = false;
    });
  }

  ngOnDestroy() {
    this.formsChangedSub.unsubscribe();
  }

  fetchFormsRequiredData() {
    return forkJoin([
      this.rmasService.getRmaSettings().pipe((tap((rmaSettings) => {
        this.rmaTypes = rmaSettings.types;
        this.freightCharges = rmaSettings.freightcharges;
        this.statuses = rmaSettings.statuses;
      }))),
      this.shipMethodsService.getShipmentMethods().pipe(tap((shipments: ShipmentMethodModel[]) => this.shipMethods = shipments)),
      this.locationsService.getLocations().pipe(tap((locations: ItemLocationModel[]) => this.locations = locations)),
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries))
    ]).toPromise().catch((res: any) => {
      const snackBarRef = this.snackBar.open(res.error?.message || 'There was an error', 'Retry', {panelClass: ['bg-accent-600', 'text-white']});
      snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
    });
  }

  searchForInvoice(templateRef, searchValue: string) {
    this.searching = true;
    this.formBasicInfo.get('linked.invoice.id').disable();
    this.invoicesService.getCollectionHandler().search(searchValue).then((invoices: InvoiceModel[]) => {
      if (invoices.length === 1) {
        this.selectInvoice(invoices[0]);
      } else {
        this.invoicesSearchDialog = this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Select Invoice',
            content: templateRef
          }
        });
        this.invoiceSearchResults = invoices;
        this.invoicesSearchDialog.afterClosed().toPromise().then(() => this.invoiceSearchResults = null);
      }
    }).catch((res: any) => {
      this.snackBar.open(res.error?.messsage || 'There was an error', null, {panelClass: ['bg-accent-600', 'text-white'], duration: 6000});
    }).finally(() => {
      this.searching = false;
      this.formBasicInfo.get('linked.invoice.id').enable();
    });
  }

  selectInvoice(invoice: InvoiceModel) {
    this.formBasicInfo.get('linked.invoice.id').setValue(invoice._id);
    this.formBasicInfo.get('custcontact.name').setValue(invoice.billcontact.name);
    this.formBasicInfo.get('custcontact.email').setValue(invoice.billcontact.email);
    this.formBasicInfo.get('custcontact.phone').setValue(invoice.billcontact.phone);
    this.selectedInvoice = invoice;
    if (this.invoicesSearchDialog) {
      this.invoicesSearchDialog.close();
    }
  }

  cancelCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
        panelClass: 'dialog-size-auto',
        data: {
          content: '<span class="fs-18">Are you sure you want to cancel?</span>',
          panelClass: 'dialog-size-small',
          buttons: [
            {text: 'No', cssClass: 'bg-primary-100', role: 'cancel'},
            {text: 'Yes', cssClass: 'accent', handler: () => {this.router.navigate(['returns/list']); }}
          ]
        }
      });
    } else {
      this.router.navigate(['returns/list']);
    }
  }

  handleSave() {
    if (this.formItems.invalid) {
      this.formItems.markAllAsTouched();
      return;
    }
    if (this.formBasicInfo.get('freightcharges').value === 'CUSTOMER') {
      this.formPickup = this.rmaFormsService.getPickupForm();
      this.formShipUnits = this.rmaFormsService.getShipUnitsForm();
    }
    if (this.formShipUnits.invalid) {
      this.formShipUnits.markAllAsTouched();
      return;
    }

    this.saving = true;

    const rma = new ReturnModel()
      .hydrate(this.formBasicInfo.value)
      .hydrate(this.formItems.value)
      .hydrate(this.formPickup.value)
      .hydrate(this.formShipUnits.value);

    rma.custno = this.selectedInvoice.custno;
    rma.custname = this.selectedInvoice.custname;

    this.rmasService.create(rma).toPromise().then((newRma: ReturnModel) => {
      setTimeout(() => {
        this.router.navigate([`returns/details/${newRma._id}`], {}).then(() => {
          this.saving = false;
        });
      });
    }).catch((res: any) => {
      this.saving = false;
      this.snackBar.open(res.error?.message ||  'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    });
  }

}
