import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { merge, Subscription, forkJoin, of, lastValueFrom } from 'rxjs';
import { tap } from 'rxjs/operators';

import { LayoutService } from '../../../../layout/layout.service';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { Country } from 'src/app/shared/interfaces';
import { CountriesService } from 'src/app/shared/services';
import { PurchaseOrderModel } from '../../models/purchase-order.model';
import { PurchaseOrdersService } from '../../services/purchase-orders.service';
import { PurchaseOrderFormsService } from '../../forms/purchase-order-forms.service';
import { VendorModel } from 'src/app/modules/vendors/models';
import { VendorsService } from 'src/app/modules/vendors/services';
import { LocationsService } from 'src/app/modules/inventory/services';
import { ItemLocationModel } from 'src/app/modules/inventory/models';
import { PaymentTermModel } from 'src/app/modules/customers/models';
import { PaymentTermsService } from 'src/app/modules/customers/services';
import { StepperSelectionEvent } from '@angular/cdk/stepper';

@Component({
    selector: 'app-purchase-order-create',
    templateUrl: './purchase-order-create.component.html'
})
export class PurchaseOrderCreateComponent implements OnInit, OnDestroy {

    loading: boolean;
    saving: boolean;
    searchingVendors: boolean;

    purchaseOrder: PurchaseOrderModel;
    vendor: VendorModel;

    // Dependencies
    countries: Country[];
    locations: ItemLocationModel[];
    paymentTerms: PaymentTermModel[];
    tags: string[];

    formVendor: FormGroupTyped<Partial<PurchaseOrderModel>>;
    formBilling: FormGroupTyped<Partial<PurchaseOrderModel>>;
    formShipping: FormGroupTyped<Partial<PurchaseOrderModel>>;
    formSettings: FormGroupTyped<Partial<PurchaseOrderModel>>;
    formItems: FormGroupTyped<Partial<PurchaseOrderModel>>;
    formsChanged: boolean;
    formChangesSub: Subscription;

    vendorSearchResults: VendorModel[];
    vendorSearchDialog: MatDialogRef<DialogComponent>;

    constructor(private layoutService: LayoutService, private poFormsService: PurchaseOrderFormsService, private poService: PurchaseOrdersService,
                private countriesService: CountriesService, private dialog: MatDialog, private router: Router, private snackBar: MatSnackBar,
                private vendorsService: VendorsService, private locationsService: LocationsService, private termsService: PaymentTermsService) { }

    ngOnInit() {
        this.layoutService.setPageDetails({
            pageTitle: 'New Purchase Order'
        });

        this.purchaseOrder = new PurchaseOrderModel();
        this.formVendor = this.poFormsService.getVendorForm();
        this.formBilling = this.poFormsService.getBillingForm();
        this.formShipping = this.poFormsService.getShippingForm();
        this.formSettings = this.poFormsService.getSettingsForm();
        this.formItems = this.poFormsService.getItemsForm();

        this.fetchFormsRequiredData();

        this.formChangesSub = merge(
            this.formVendor.valueChanges,
            this.formBilling.valueChanges,
            this.formShipping.valueChanges,
            this.formSettings.valueChanges
        ).subscribe(changes => {
            this.formsChanged = true;
            this.purchaseOrder.hydrate(changes);
            this.purchaseOrder.updateTotals();
        });
    }

    ngOnDestroy() {
        this.formChangesSub.unsubscribe();
    }

    fetchFormsRequiredData() {
        this.loading = true;

        lastValueFrom(forkJoin([
            of(this.countriesService.getCountries()).pipe(tap(countries => this.countries = countries)),
            this.locationsService.getLocations().pipe(tap(locations => this.locations = locations)),
            this.termsService.getPaymentTerms().pipe(tap(terms => this.paymentTerms = terms)),
            this.poService.getTags().pipe(tap(tags => this.tags = tags))
        ]))
        .then(() => this.loading = false)
        .catch((res: any) => {
            const snackBarRef = this.snackBar.open(res.error.message || 'There was an error', 'Retry', { panelClass: ['bg-accent-600', 'text-white'] });
            lastValueFrom(snackBarRef.onAction()).then(() => this.fetchFormsRequiredData());
        });
    }

    patchForms(purchaseOrder: PurchaseOrderModel) {
        this.formVendor.patchValue(purchaseOrder, { emitEvent: false });
        this.formBilling.patchValue(purchaseOrder, { emitEvent: false });
        this.formShipping.patchValue(purchaseOrder, { emitEvent: false });
        this.formSettings.patchValue(purchaseOrder, { emitEvent: false });
        this.formItems.patchValue(purchaseOrder, { emitEvent: false });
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
                        { text: 'Yes', color: 'accent', handler: () => { this.router.navigate(['purchasing', 'purchase-orders']); } }
                    ]
                }
            });
        } else {
            this.router.navigate(['purchasing', 'purchase-orders']);
        }
    }

    save() {
        if (this.formItems.invalid) {
            this.formItems.markAllAsTouched();
            return;
        }

        this.saving = true;
        lastValueFrom(this.poService.create(this.purchaseOrder)).then((newPurchaseOrder: PurchaseOrderModel) => {
            setTimeout(() => {
                this.router.navigate([`purchasing/purchase-orders/${newPurchaseOrder._id}`], {});
            });
        }).catch((res: any) => {
            this.snackBar.open(res.error.message || 'Purchase order could not be created. Please try again later!', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        }).finally(() => this.saving = false);
    }

    searchForVendor(templateRef, searchValue: string) {
        this.searchingVendors = true;
        this.formVendor.get('vendname').disable({ emitEvent: false });
        this.vendorsService.getCollectionHandler().search(searchValue).then((vendors: VendorModel[]) => {
            if (vendors.length === 1) {
                this.selectVendor(vendors[0]);
            } else {
                this.vendorSearchDialog = this.dialog.open(DialogComponent, {
                    panelClass: ['dialog-size-medium', 'full-width-content'],
                    disableClose: true,
                    data: {
                        header: 'Select Vendor',
                        content: templateRef
                    }
                });
                this.vendorSearchResults = vendors;
                lastValueFrom(this.vendorSearchDialog.afterClosed()).then(() => this.vendorSearchResults = null);
            }
        }).catch((res: any) => {
            this.snackBar.open(res.error.message || 'There was an error', null, { panelClass: ['bg-accent-600', 'text-white'], duration: 6000 });
        }).finally(() => {
            this.searchingVendors = false;
            this.formVendor.get('vendname').enable({ emitEvent: false });
        });
    }

    selectVendor(vendor: VendorModel) {
        this.vendor = vendor;
        this.purchaseOrder.setVendor(vendor);

        this.patchForms(this.purchaseOrder);
        this.formVendor.get('vendname').disable({ emitEvent: false });

        if (this.vendorSearchDialog) {
            this.vendorSearchDialog.close();
        }
    }

    clearVendor() {
        this.vendor = null;
        this.purchaseOrder.removeVendor();

        this.patchForms(this.purchaseOrder);
        this.formVendor.get('vendname').enable({ emitEvent: false });
        this.formVendor.get('vendname').markAsPristine();
    }
}
