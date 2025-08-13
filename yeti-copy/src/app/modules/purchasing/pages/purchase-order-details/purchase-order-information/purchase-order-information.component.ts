import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { lastValueFrom, Subscription } from 'rxjs';

import { AuthService } from 'src/app/core/services';
import { PrintService } from 'src/app/modules/print/services/print.service';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { CountriesService } from 'src/app/shared/services';
import { POShippingStatusComponent } from '../../../components/purchase-order-shipping-status/purchase-order-shipping-status.component';
import { PurchaseOrderModel } from '../../../models/purchase-order.model';
import { PurchaseOrdersService } from '../../../services/purchase-orders.service';
import { PurchaseOrderDetailsService } from '../purchase-order-details.service';
import { POEditDetailsComponent } from './edit-details/edit-details.component';
import { POEditItemsComponent } from './edit-items/edit-items.component';
import { ItemInventoryModalComponent } from '../../../../inventory/components/item-inventory/item-inventory-modal.component';
import { VendorModel } from '../../../../vendors/models';
import { VendorsService } from '../../../../vendors/services';

@Component({
    selector: 'app-purchase-order-information',
    templateUrl: './purchase-order-information.component.html'
})
export class PurchaseOrderInformationComponent implements OnInit, OnDestroy {

    @ViewChild('changeVendor') changeVendorTemplate: TemplateRef<any>;

    loading: boolean;
    printTemplates: any[];
    dialogRef: MatDialogRef<any>;

    purchaseOrder: PurchaseOrderModel;
    poDetailsSubscription: Subscription;

    searchResults: VendorModel[];
    vendorSearchDialog: MatDialogRef<DialogComponent>;
    searchingVendors: boolean;
    newVendor: VendorModel;
    errorMessage: string;

    constructor(private pageService: PurchaseOrderDetailsService, public authService: AuthService, public countriesService: CountriesService,
                private poService: PurchaseOrdersService, private printService: PrintService, private dialog: MatDialog, private snackBar: MatSnackBar,
                private vendorsService: VendorsService) { }

    ngOnInit() {
        this.loading = true;
        this.poDetailsSubscription = this.pageService.purchaseOrderDetails.subscribe((purchaseOrder) => {
            if (purchaseOrder) { this.purchaseOrder = purchaseOrder; }
        });

        lastValueFrom(this.poService.getSettings()).then((poSettings) => {
            this.printTemplates = poSettings.printTemplates;
            this.loading = false;
        });
    }

    ngOnDestroy() {
        this.poDetailsSubscription.unsubscribe();
    }

    purchaseOrderChanged(purchaseOrder: PurchaseOrderModel) {
        this.pageService.purchaseOrderDetails.next(purchaseOrder);
    }

    openPOEditDetails() {
        const dialogRef = this.dialog.open(POEditDetailsComponent, {
            panelClass: 'dialog-size-large',
            disableClose: true,
            data: { purchaseOrder: this.purchaseOrder }
        });

        dialogRef.afterClosed().subscribe((purchaseOrder?: PurchaseOrderModel | undefined) => {
            if (purchaseOrder) { this.purchaseOrderChanged(purchaseOrder); }
        });
    }

    openPOEditItems() {
        const dialogRef = this.dialog.open(POEditItemsComponent, {
            panelClass: 'dialog-size-large',
            disableClose: true,
            data: { purchaseOrder: this.purchaseOrder }
        });

        dialogRef.afterClosed().subscribe((purchaseOrder?: PurchaseOrderModel | undefined) => {
            if (purchaseOrder) { this.purchaseOrderChanged(purchaseOrder); }
        });
    }

    showShippingStatus() {
        this.dialogRef = this.dialog.open(POShippingStatusComponent, {
            disableClose: true,
            autoFocus: false,
            panelClass: ['dialog-size-medium', 'full-width-content'],
            data: { purchaseOrderId: this.purchaseOrder._id }
        });
    }

    openItemInventoryModal(itemId: string): void {
      this.dialog.open(ItemInventoryModalComponent, {
        disableClose: true,
        autoFocus: false,
        width: '800px',
        data: itemId
      });
    }

    export() {
        const url = this.printService.getExportUrl('purchases', this.purchaseOrder._id, {});
        this.printService.downloadFile(url.toString());
    }

    approve() {
        const confirmHandler = () => {
            this.loading = true;
            lastValueFrom(this.poService.approve(this.purchaseOrder)).then((responsePO) => {
                this.purchaseOrderChanged(responsePO);
            }).catch(e => {
                this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white'] });
            }).finally(() => this.loading = false);
        };

        this.dialog.open(DialogComponent, {
            panelClass: 'dialog-size-small',
            disableClose: true,
            data: {
                header: 'Approve purchase order',
                content: 'Are you sure you want to approve this purchase order?',
                buttons: [
                    { text: 'Cancel', role: 'cancel', cssClass: 'bg-primary-100' },
                    { text: 'Approve', color: 'accent', handler: confirmHandler.bind(this) }
                ]
            }
        });
    }

    cancel() {
        const confirmHandler = () => {
            this.loading = true;
            lastValueFrom(this.poService.cancel(this.purchaseOrder)).then((responsePO) => {
                this.purchaseOrderChanged(responsePO);
            }).catch(e => {
                this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white'] });
            }).finally(() => this.loading = false);
        };

        this.dialog.open(DialogComponent, {
            panelClass: 'dialog-size-small',
            disableClose: true,
            data: {
                header: 'Cancel purchase order',
                content: 'Are you sure you want to cancel this purchase order?',
                buttons: [
                    { text: 'No', role: 'cancel', cssClass: 'bg-primary-100' },
                    { text: 'Yes', color: 'accent', handler: confirmHandler.bind(this) }
                ]
            }
        });
    }

    reopen() {
        const confirmHandler = () => {
            this.loading = true;
            lastValueFrom(this.poService.reopen(this.purchaseOrder)).then((responsePO) => {
                this.purchaseOrderChanged(responsePO);
            }).catch(e => {
                this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white'] });
            }).finally(() => this.loading = false);
        };

        this.dialog.open(DialogComponent, {
            panelClass: 'dialog-size-small',
            disableClose: true,
            data: {
                header: 'Reopen purchase order',
                content: 'Are you sure you want to reopen this purchase order?',
                buttons: [
                    { text: 'Cancel', role: 'cancel', cssClass: 'bg-primary-100' },
                    { text: 'Reopen', color: 'accent', handler: confirmHandler.bind(this) }
                ]
            }
        });
    }

    isAllowed(permissions: string | string[]): any {
        return this.authService.isAllowed(permissions);
    }

    _hasEdit() {
        return this.authService.isAllowed('purchases.methods.update') &&  !['COMPLETE', 'CANCELED'].includes(this.purchaseOrder.status);
    }

    _hasDownload() {
        return true;
    }

    _hasShippingStatus() {
        return true;
    }

    _hasApprove() {
        return this.authService.isAllowed('purchases.methods.create') && this.purchaseOrder.status === 'PENDING';
    }

    _hasCancel() {
        return this.authService.isAllowed('purchases.methods.create') && ['APPROVED', 'PARTIAL', 'PENDING'].includes(this.purchaseOrder.status);
    }

    _hasReopen() {
        return this.authService.isAllowed('purchases.methods.create') && this.purchaseOrder.status === 'CANCELED';
    }

    _hasChangeVendor() {
      return this.authService.isAllowed('purchases.methods.update') && this.purchaseOrder.status === 'PENDING';
    }

  showChangeVendorDialog(){
    this.errorMessage = null;
    this.newVendor = null;

    this.dialogRef = this.dialog.open(DialogComponent, {
      disableClose: true,
      height: 'auto',
      panelClass: 'dialog-size-small',

      data: {
        header: 'Change vendor for ' + this.purchaseOrder,
        content: this.changeVendorTemplate,
        buttons: [
          {
            text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel'},
          {
            text: 'Ok',
            color: 'accent',
            handler: () => {
              if (!this.newVendor) {
                this.errorMessage = 'Please select a new vendor';
                return false;
              }
              this.loading = true;
              const newPo = new PurchaseOrderModel().hydrate(this.purchaseOrder);
              newPo.changeVendor(this.newVendor);
              lastValueFrom(this.poService.update(newPo)).then((responsePO) => {
                this.purchaseOrder = responsePO;
                this.purchaseOrderChanged(this.purchaseOrder);
                this.snackBar.open('The purchase order was successfully updated', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
              }).catch((res: any) => {
                this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
              }).finally(() => {
                this.loading = false;
              });
            }
          }
        ]
      },
    });
  }
  searchForVendors( templateRef, searchValue: string ) {
    this.searchingVendors = true;
    const vendorsCollection = this.vendorsService.getCollectionHandler();
    vendorsCollection.search(searchValue).then((response: VendorModel[]) => {
      this.searchResults = response;
      this.vendorSearchDialog =  this.dialog.open(DialogComponent, {
        panelClass: 'full-width-content',
        disableClose: true,
        data: {
          header: 'Select Vendor',
          content: templateRef
        }
      });
      this.searchingVendors = false;
    });
  }

  selectVendor(vendor: VendorModel) {
    this.newVendor = vendor;
    this.vendorSearchDialog.close();
  }
}
