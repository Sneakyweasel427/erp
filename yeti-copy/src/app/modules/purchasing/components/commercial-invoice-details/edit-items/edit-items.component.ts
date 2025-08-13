import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, lastValueFrom } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CommercialInvoiceModel } from '../../../models/commercial-invoice.model';
import { CommercialInvoicesService } from '../../../services/commercial-invoices.service';
import { CommercialInvoiceFormsService } from '../../../forms/commercial-invoice-forms.service';
import { ItemLocationModel } from 'src/app/modules/inventory/models';
import { LocationsService } from 'src/app/modules/inventory/services';

interface ModalData {
    commercialInvoice: CommercialInvoiceModel | string;
}

@Component({
    selector: 'app-ci-edit-items',
    templateUrl: './edit-items.component.html'
})
export class CIEditItemsComponent implements OnInit {

    formItems: FormGroupTyped<Partial<CommercialInvoiceModel>>;
    formShipUnits: FormGroupTyped<Partial<CommercialInvoiceModel>>;
    formShipPallets: FormGroupTyped<Partial<CommercialInvoiceModel>>;

    readonly STEP_ITEMS = 'items';
    readonly STEP_SHIP_UNITS = 'shipUnits';
    readonly STEP_SHIP_UNITS_SETTINGS = 'shipUnitsSettings';
    currentStep = this.STEP_ITEMS;

    loading: boolean;
    errorMessage: string;

    commercialInvoice: CommercialInvoiceModel;

    // Dependencies
    locations: ItemLocationModel[];

    constructor(private dialogRef: MatDialogRef<CIEditItemsComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private ciService: CommercialInvoicesService,
                private snackBar: MatSnackBar, private ciForms: CommercialInvoiceFormsService, private locationsService: LocationsService) { }

    ngOnInit() {
        this.loading = true;

        this.formItems = this.ciForms.getItemsForm();
        this.formShipUnits = this.ciForms.getShipUnitsForm();
        this.formShipPallets = this.ciForms.getShipPalletsForm();

        const ciId = this.modalData.commercialInvoice instanceof CommercialInvoiceModel ? this.modalData.commercialInvoice._id : this.modalData.commercialInvoice;

        lastValueFrom(this.ciService.getCommercialInvoice(ciId, { lock: 'true' })).then((commercialInvoice) => {
            this.commercialInvoice = commercialInvoice;
            this.fetchFormsRequiredData();
        }).catch((res: any) => {
            this.dialogRef.close();
            this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        });
    }

    fetchFormsRequiredData() {
        lastValueFrom(forkJoin([
            this.locationsService.getLocations().pipe(tap(locations => this.locations = locations))
        ])).then(() => {
            this.commercialInvoice.items.forEach(() => (this.formItems.get('items') as FormArray).push(this.ciForms.getLineItemForm()));
            
            this.commercialInvoice.shipunits.forEach(shipunit => {
                const shipUnitForm = this.ciForms.getShipUnitForm();
                shipunit.items.forEach(() => (shipUnitForm.get('items') as FormArray).push(this.ciForms.getShipUnitItemForm()));
                (this.formShipUnits.get('shipunits') as FormArray).push(shipUnitForm);
            });

            this.commercialInvoice.pallets.forEach(shipPallet => {
                const shipPalletForm = this.ciForms.getShipPalletForm();
                (this.formShipPallets.get('pallets') as FormArray).push(shipPalletForm);
            });

            this.formItems.patchValue(this.commercialInvoice);
            this.formItems.markAllAsTouched();

            this.formShipUnits.patchValue(this.commercialInvoice);
            this.formShipUnits.markAllAsTouched();
            this.formShipUnits.updateValueAndValidity();

            this.formShipPallets.patchValue(this.commercialInvoice);
            this.formShipPallets.markAllAsTouched();
            this.formShipPallets.updateValueAndValidity();

        }).catch((res: any) => {
            this.dialogRef.close();
            this.snackBar.open(res.error?.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        }).finally(() => this.loading = false);
    }

    save() {
        this.formItems.markAllAsTouched();
        this.formShipPallets.markAllAsTouched();
        if (this.formItems.invalid || this.formShipPallets.invalid) { return; }

        this.loading = true;
        this.commercialInvoice.hydrate(this.formItems.value);
        this.commercialInvoice.hydrate(this.formShipUnits.value);
        this.commercialInvoice.hydrate(this.formShipPallets.value);

        lastValueFrom(this.ciService.update(this.commercialInvoice)).then((newCommercialInvoice) => {
            this.dialogRef.close(newCommercialInvoice);
            this.snackBar.open('Commercial Invoice was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
        }).catch((res: any) => {
            this.errorMessage = res.error?.message || 'Commercial Invoice could not be updated. Try again later.';
        }).finally(() => this.loading = false);
    }

    cancel(): void {
        lastValueFrom(this.ciService.getCommercialInvoice(this.commercialInvoice._id, { lock: 'false' }));
        this.dialogRef.close();
    }
}
