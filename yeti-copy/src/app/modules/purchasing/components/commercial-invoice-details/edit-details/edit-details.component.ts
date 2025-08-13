import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, lastValueFrom, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { Country } from 'src/app/shared/interfaces';
import { CountriesService } from 'src/app/shared/services';
import { CommercialInvoiceModel } from '../../../models/commercial-invoice.model';
import { CommercialInvoicesService } from '../../../services/commercial-invoices.service';
import { CommercialInvoiceFormsService } from '../../../forms/commercial-invoice-forms.service';

interface ModalData {
    commercialInvoice: CommercialInvoiceModel | string;
}

@Component({
    selector: 'app-ci-edit-details',
    templateUrl: './edit-details.component.html'
})
export class CIEditDetailsComponent implements OnInit {

    formBasicInfo: FormGroupTyped<Partial<CommercialInvoiceModel>>;

    loading: boolean;
    errorMessage: string;

    commercialInvoice: CommercialInvoiceModel;

    // Dependencies
    countries: Country[];

    constructor(private dialogRef: MatDialogRef<CIEditDetailsComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private ciService: CommercialInvoicesService,
                private snackBar: MatSnackBar, private ciFormsService: CommercialInvoiceFormsService, private countriesService: CountriesService) { }

    ngOnInit() {
        this.loading = true;
        this.formBasicInfo = this.ciFormsService.getBasicInfoForm();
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
            of(this.countriesService.getCountries()).pipe(tap(countries => this.countries = countries)),
        ])).then(() => {
            this.formBasicInfo.patchValue(this.commercialInvoice);
            this.formBasicInfo.markAllAsTouched();
        }).catch((res: any) => {
            this.dialogRef.close();
            this.snackBar.open(res.error?.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        }).finally(() => this.loading = false);
    }

    save() {
        if (this.formBasicInfo.invalid) { return; }

        this.loading = true;

        this.commercialInvoice.hydrate(this.formBasicInfo.value);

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
