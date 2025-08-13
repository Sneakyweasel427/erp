import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

import { CommercialInvoiceModel } from '../../models/commercial-invoice.model';
import { CommercialInvoicesService } from '../../services/commercial-invoices.service';

interface ModalData {
    purchaseOrderId: string;
}
@Component({
    selector: 'app-po-shipping-status',
    templateUrl: './purchase-order-shipping-status.component.html',
    styleUrls: ['./purchase-order-shipping-status.component.scss']
})
export class POShippingStatusComponent implements OnInit {

    loading: boolean;
    errorMessage: string;
    commercialInvoices: CommercialInvoiceModel[];

    constructor(private dialogRef: MatDialogRef<POShippingStatusComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private commecrialInvoicesService: CommercialInvoicesService) { }

    ngOnInit(): void {
        this.loading = true;
        this.commecrialInvoicesService.getCollectionHandler().filter(`status ne ENTERED and items.ponumber eq ${ this.modalData.purchaseOrderId }`)
            .then(commecrialInvoices => this.commercialInvoices = commecrialInvoices)
            .catch(e => this.errorMessage = e.error?.message ? e.error.message : 'There was an error, please try again.')
            .finally(() => this.loading = false);
    }

    cancel(): void {
        this.dialogRef.close();
    }
}
