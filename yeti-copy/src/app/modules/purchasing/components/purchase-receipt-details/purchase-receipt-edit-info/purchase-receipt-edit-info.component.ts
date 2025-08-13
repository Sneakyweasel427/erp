import { Component, OnInit, Inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormArray } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { ItemsService, LocationsService } from '../../../../inventory/services';
import { PurchaseReceiptModel } from '../../../models/purchase-receipt.model';
import { PurchaseReceiptsService } from '../../../services/purchase-receipts.service';
import { PurchaseReceiptFormsService } from '../../../forms/purchase-receipt-forms.service';
import { VendorModel } from 'src/app/modules/vendors/models';
import { forkJoin, lastValueFrom, of, tap } from 'rxjs';
import { PurchaseOrdersService } from '../../../services/purchase-orders.service';
import { PaymentTermsService } from 'src/app/modules/customers/services';
import { CountriesService } from 'src/app/shared/services';
import { VendorsService } from 'src/app/modules/vendors/services';
import { Country } from 'src/app/shared/interfaces';
import { ItemLocationModel } from 'src/app/modules/inventory/models';
import { PaymentTermModel } from 'src/app/modules/customers/models';

interface ModalData {
  receipt: PurchaseReceiptModel;
}

@Component({
  selector: 'app-purchase-receipt-edit-info',
  templateUrl: './purchase-receipt-edit-info.component.html',
  styleUrls: ['./purchase-receipt-edit-info.component.scss']
})
export class PurchaseReceiptEditInfoComponent implements OnInit {

  formGroup: FormGroupTyped<Partial<PurchaseReceiptModel>>;

  receipt: PurchaseReceiptModel;
  vendor: VendorModel;

  //dependencies
  countries: Country[];
  locations: ItemLocationModel[];
  paymentTerms: PaymentTermModel[];

  loading: boolean;
  errorMessage: string;

  constructor(public dialogRef: MatDialogRef<PurchaseReceiptModel>, 
              @Inject(MAT_DIALOG_DATA) public modalData: ModalData, 
              private snackBar: MatSnackBar,
              private purcaseReceiptsFormsService: PurchaseReceiptFormsService, 
              private itemsService: ItemsService, 
              private purcaseReceiptsService: PurchaseReceiptsService,
              private poService: PurchaseOrdersService,
              private locationsService: LocationsService,
              private termsService: PaymentTermsService, 
              private countriesService: CountriesService, 
              private vendorsService: VendorsService) { }

  ngOnInit() {
    this.loading = true;

    const receiptId = this.modalData.receipt instanceof PurchaseReceiptModel ? this.modalData.receipt._id : this.modalData.receipt;

    this.formGroup = this.purcaseReceiptsFormsService.getInfoForm();


    lastValueFrom(this.purcaseReceiptsService.getPurchaseReceipt(receiptId, {lock: 'true'})).then((receipt) => {
      this.receipt = receipt;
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
        this.vendorsService.getVendor(this.receipt.vendno).pipe(tap(vendor => this.vendor = vendor))
    ])).then(() => {
        this.formGroup.patchValue(this.receipt);
        this.formGroup.markAllAsTouched();
    }).catch((res: any) => {
        this.dialogRef.close();
        this.snackBar.open(res.error?.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
}

  save() {
    if (this.formGroup.invalid) { return; }
    this.loading = true;

    this.receipt.hydrate(this.formGroup.value);

    this.purcaseReceiptsService.update(this.receipt).toPromise().then((newRequisition) => {
      this.dialogRef.close(newRequisition);
      this.snackBar.open('Receipt items were updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res) => {
      this.errorMessage = res.error?.message || 'Receipt items could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.purcaseReceiptsService.getPurchaseReceipt(this.receipt._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
