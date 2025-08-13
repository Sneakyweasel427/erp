import { HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

import { ApiService } from '../../../core/services';

@Injectable({
    providedIn: 'root'
})
export class PrintService {

    constructor(private api: ApiService, private router: Router, private snackBar: MatSnackBar) { }

    getPreviewUrl(resource: string, identifier: string, template: string, queryParams: { [param: string]: string | string[]; }) {
        switch (true) {
            case resource === 'reports':
                return this.router.createUrlTree(['reports', identifier, 'print-preview'], { queryParams });
            case resource === 'items':
            case resource === 'orders':
            case resource === 'bills':
            case resource === 'orders-drafts':
            case resource === 'credits':
            case resource === 'payments':
            case resource === 'creditsap':
            case resource === 'claims':
            case resource === 'returns':
            case resource === 'inventory-adjustments':
            case resource === 'transfers':
            case resource === 'invoices':
            case resource === 'receipts':
            case resource === 'shipments':
            case resource === 'requisitions':
            case resource === 'poshipments':
            case resource === 'poreceipts':
            case resource === 'purchases':
            case resource === 'trial-balance':
            case resource === 'gl-journal':
            case resource === 'production-batch':
                return this.router.createUrlTree([resource, identifier, 'print-preview', template].filter(el => !!el), { queryParams } );
            default:
                return null;
        }
    }

    getDownloadUrl(resource: string, identifier: string, template: string, queryParams: { [param: string]: string | string[]; }) {
        switch (true) {
            case resource === 'reports':
                return this.router.createUrlTree(['reports', identifier, 'download'], { queryParams });
            case resource === 'items':
            case resource === 'orders':
            case resource === 'orders-drafts':
            case resource === 'credits':
            case resource === 'claims':
            case resource === 'returns':
            case resource === 'inventory-adjustments':
            case resource === 'transfers':
            case resource === 'invoices':
            case resource === 'receipts':
            case resource === 'requisitions':
            case resource === 'poshipments':
            case resource === 'poreceipts':
            case resource === 'purchases':
            case resource === 'trial-balance':
            case resource === 'gl-journal':
            case resource === 'production-batch':
                return this.router.createUrlTree([resource, identifier, 'download', template].filter(el => !!el), { queryParams });
            default:
                return null;
        }
    }

    getExportUrl(resource: string, identifier: string, queryParams: { [param: string]: string | string[]; }) {
        switch (true) {
            case resource === 'bank-reconciliation':
            case resource === 'invoices':
            case resource === 'orders':
            case resource === 'purchases':
            case resource === 'reports':
            case resource === 'production-batch':
                return this.router.createUrlTree([resource, identifier, 'export'], { queryParams });
            default:
                return null;
        }
    }

    getPrintPreview(resource: string, identifier: string, template: string, queryParams: { [param: string]: string | string[]; }) {
        const previewUrl = this.getPreviewUrl(resource, identifier, template, queryParams).toString();
        return this.api.get(previewUrl, { responseType: 'text/html' });
    }

    downloadFile(url: string, filename?: string) {
        return this.api.get(url, { responseType: 'blob', observe: 'response' }).pipe(
            tap((response) => {
                if (response.status === 200) {
                    const downloadLink = document.createElement('a');
                    downloadLink.href = window.URL.createObjectURL(new Blob([response.body], { type: (response.headers as HttpHeaders).get('Content-Type') }));
                    downloadLink.download = filename ? filename : (response.headers as HttpHeaders).get('File-Name');
                    downloadLink.click();
                } else if (response.status === 202) {
                    this.snackBar.open('This download is taking too long. You will receive an email when the file is ready.', null, { duration: 7000, panelClass: ['bg-success', 'text-white'] });
                }
            }),
            catchError(e => {
                this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white'] });
                return throwError(e);
            })
        ).toPromise();
    }
}
