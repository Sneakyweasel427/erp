import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, lastValueFrom, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { PurchaseOrdersService } from 'src/app/modules/purchasing/services/purchase-orders.service';
import { PurchaseOrderModel } from 'src/app/modules/purchasing/models/purchase-order.model';
import { VendorModel } from 'src/app/modules/vendors/models';
import { Country } from 'src/app/shared/interfaces';
import { ItemLocationModel } from 'src/app/modules/inventory/models';
import { PaymentTermModel } from 'src/app/modules/customers/models';
import { PurchaseOrderFormsService } from 'src/app/modules/purchasing/forms/purchase-order-forms.service';
import { PaymentTermsService } from 'src/app/modules/customers/services';
import { LocationsService } from 'src/app/modules/inventory/services';
import { CountriesService } from 'src/app/shared/services';
import { VendorsService } from 'src/app/modules/vendors/services';

interface ModalData {
    purchaseOrder: PurchaseOrderModel | string;
}

@Component({
    selector: 'app-po-edit-details',
    templateUrl: './edit-details.component.html'
})
export class POEditDetailsComponent implements OnInit {

    formVendor: FormGroupTyped<Partial<PurchaseOrderModel>>;
    formBilling: FormGroupTyped<Partial<PurchaseOrderModel>>;
    formShipping: FormGroupTyped<Partial<PurchaseOrderModel>>;
    formSettings: FormGroupTyped<Partial<PurchaseOrderModel>>;

    loading: boolean;
    errorMessage: string;

    purchaseOrder: PurchaseOrderModel;
    vendor: VendorModel;

    // Dependencies
    countries: Country[];
    locations: ItemLocationModel[];
    paymentTerms: PaymentTermModel[];
    tags: string[];

    constructor(private dialogRef: MatDialogRef<POEditDetailsComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private poService: PurchaseOrdersService,
                private snackBar: MatSnackBar, private poFormsService: PurchaseOrderFormsService, private locationsService: LocationsService,
                private termsService: PaymentTermsService, private countriesService: CountriesService, private vendorsService: VendorsService) { }

    ngOnInit() {
        this.loading = true;

        this.formVendor = this.poFormsService.getVendorForm(); 
        this.formBilling = this.poFormsService.getBillingForm();
        this.formShipping = this.poFormsService.getShippingForm();
        this.formSettings = this.poFormsService.getSettingsForm();

        const poId = this.modalData.purchaseOrder instanceof PurchaseOrderModel ? this.modalData.purchaseOrder._id : this.modalData.purchaseOrder;

        lastValueFrom(this.poService.getPurchaseOrder(poId, { lock: 'true' })).then((purchaseOrder) => {
            this.purchaseOrder = purchaseOrder;
            this.fetchFormsRequiredData();
        }).catch((res: any) => {
            this.dialogRef.close();
            this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        });
    }

    fetchFormsRequiredData() {
        lastValueFrom(forkJoin([
            of(this.countriesService.getCountries()).pipe(tap(countries => this.countries = countries)),
            this.locationsService.getLocations().pipe(tap(locations => this.locations = locations)),
            this.termsService.getPaymentTerms().pipe(tap(terms => this.paymentTerms = terms)),
            this.poService.getTags().pipe(tap(tags => this.tags = tags)),
            this.vendorsService.getVendor(this.purchaseOrder.vendno).pipe(tap(vendor => this.vendor = vendor))
        ])).then(() => {
            this.formVendor.patchValue(this.purchaseOrder);
            this.formBilling.patchValue(this.purchaseOrder);
            this.formShipping.patchValue(this.purchaseOrder);
            this.formSettings.patchValue(this.purchaseOrder);
            // on edit we need to mark them all as touched to show errors
            this.formVendor.markAllAsTouched();
            this.formBilling.markAllAsTouched();
            this.formShipping.markAllAsTouched();
            this.formSettings.markAllAsTouched();
        }).catch((res: any) => {
            this.dialogRef.close();
            this.snackBar.open(res.error?.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        }).finally(() => this.loading = false);
    }

    save() {
        if (this.formVendor.invalid || this.formBilling.invalid || this.formShipping.invalid || this.formSettings.invalid) {
            return;
        }

        this.loading = true;

        this.purchaseOrder.hydrate(this.formVendor.value);
        this.purchaseOrder.hydrate(this.formBilling.value);
        this.purchaseOrder.hydrate(this.formShipping.value);
        this.purchaseOrder.hydrate(this.formSettings.value);

        lastValueFrom(this.poService.update(this.purchaseOrder)).then((newPurchaseOrder) => {
            this.dialogRef.close(newPurchaseOrder);
            this.snackBar.open('Purchase Order was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
        }).catch((res: any) => {
            this.errorMessage = res.error?.message || 'Purchase Order could not be updated. Try again later.';
        }).finally(() => this.loading = false);
    }

    cancel(): void {
        lastValueFrom(this.poService.getPurchaseOrder(this.purchaseOrder._id, { lock: 'false' }));
        this.dialogRef.close();
    }
}
