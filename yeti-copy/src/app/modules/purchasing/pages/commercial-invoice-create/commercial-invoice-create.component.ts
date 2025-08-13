import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, lastValueFrom, merge, of, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { ItemsService } from '../../../inventory/services';
import { CommercialInvoiceFormsService } from '../../forms/commercial-invoice-forms.service';
import { LayoutService } from '../../../../layout/layout.service';
import { CommercialInvoicesService } from '../../services/commercial-invoices.service';
import { CommercialInvoiceModel } from '../../models/commercial-invoice.model';
import { CountriesService } from 'src/app/shared/services';
import { Country } from 'src/app/shared/interfaces';
import { ItemLocationModel } from 'src/app/modules/inventory/models';

@Component({
  selector: 'app-commercial-invoice-create',
  templateUrl: './commercial-invoice-create.component.html'
})
export class PageCommercialInvoiceCreateComponent implements OnInit, OnDestroy {

  formBasicInfo: FormGroupTyped<Partial<CommercialInvoiceModel>>;
  formItems: FormGroupTyped<Partial<CommercialInvoiceModel>>;
  formShipUnits: FormGroupTyped<Partial<CommercialInvoiceModel>>;
  formShipPallets: FormGroupTyped<Partial<CommercialInvoiceModel>>;

  loading = true;
  saving: boolean;

  formsChanged: boolean;
  formChangesSub: Subscription;

  commercialInvoice: CommercialInvoiceModel;

  countries: Country[];
  locations: ItemLocationModel[];

  constructor(public dialog: MatDialog, private snackBar: MatSnackBar, private router: Router, private layoutService: LayoutService, private itemsService: ItemsService,
              private ciForms: CommercialInvoiceFormsService, private commercialInvoicesService: CommercialInvoicesService, private countriesService: CountriesService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'New Commercial Invoice'
    });

    this.formBasicInfo = this.ciForms.getBasicInfoForm();
    this.formItems = this.ciForms.getItemsForm();
    this.formShipUnits = this.ciForms.getShipUnitsForm();
    this.formShipPallets = this.ciForms.getShipPalletsForm();

    this.fetchFormsRequiredData();

    this.formChangesSub = merge(
      this.formBasicInfo.valueChanges,
      this.formItems.valueChanges,
      this.formShipUnits.valueChanges,
      this.formShipPallets.valueChanges
    ).subscribe(() => {
      this.formsChanged = true;
    });
  }

  fetchFormsRequiredData() {
    this.loading = true;

    lastValueFrom(forkJoin([
      of(this.countriesService.getCountries()).pipe(tap(countries => this.countries = countries)),
      this.itemsService.getItemsLocations().pipe(tap((locations: ItemLocationModel[]) => this.locations = locations))
    ]))
      .then(() => this.loading = false)
      .catch((res: any) => {
        const snackBarRef = this.snackBar.open(res.error.message || 'There was an error', 'Retry', { panelClass: ['bg-accent-600', 'text-white'] });
        lastValueFrom(snackBarRef.onAction()).then(() => this.fetchFormsRequiredData());
      });
  }

  ngOnDestroy() {
    this.formChangesSub.unsubscribe();
  }

  cancel(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
        panelClass: 'dialog-size-auto',
        data: {
          content: '<span class="fs-18">Are you sure you want to cancel?</span>',
          panelClass: 'dialog-size-small',
          buttons: [
            { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
            { text: 'Yes', color: 'accent', handler: () => { this.router.navigate(['purchasing/shipments']); } }
          ]
        }
      }
      );
    } else {
      this.router.navigate(['purchasing/shipments']);
    }
  }

  save() {
    
    if (this.formBasicInfo.invalid || this.formItems.invalid || this.formShipUnits.invalid ||  this.formShipPallets.invalid) {
      this.formItems.markAllAsTouched();
      return;
    }

    this.saving = true;

    this.commercialInvoice = new CommercialInvoiceModel();
    this.commercialInvoice.hydrate(this.formBasicInfo.value);
    this.commercialInvoice.hydrate(this.formItems.value);
    this.commercialInvoice.hydrate(this.formShipUnits.value);
    this.commercialInvoice.hydrate(this.formShipPallets.value);

    lastValueFrom(this.commercialInvoicesService.create(this.commercialInvoice)).then((newCI: CommercialInvoiceModel) => {
      setTimeout(() => {
        this.router.navigate(['purchasing', 'shipments', newCI._id]);
      });
    }).catch((res) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.saving = false;
    });
  }
}
