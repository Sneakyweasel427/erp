import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Validators } from '@angular/forms';
import { HttpHeaders } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subscription } from 'rxjs';

import { ShipmentModel } from '../../../models/shipment.model';
import { AuthService } from '../../../../../core/services';
import { CountriesService } from '../../../../../shared/services';
import { ShipmentDetailsService } from '../shipment-details.service';
import { ShipmentsService } from '../../../services/shipments.service';
import { ItemInventoryModalComponent } from '../../../../inventory/components/item-inventory/item-inventory-modal.component';
import { ShipmentEditBasicInfoComponent } from './shipment-edit-basic-info/shipment-edit-basic-info.component';
import { ShipmentEditBolComponent } from './shipment-edit-bol/shipment-edit-bol.component';
import { DialogComponent } from '../../../../../shared/components/dialog/dialog.component';
import { ShipmentUpdateToInvComponent } from './shipment-update-to-inv/shipment-update-to-inv.component';
import { ShipmentUpdateToShippedComponent } from './shipment-update-to-shipped/shipment-update-to-shipped.component';
import { ShippingService } from '../../../services/shipping.service';
import { PrintTemplate } from 'src/app/shared/components/print-button/print-button.component';

declare var BrowserPrint: any;

interface SettingsOptions {
  label: string;
  value: string;
}
@Component({
  selector: 'app-shipment-information',
  templateUrl: './shipment-information.component.html',
  styleUrls: ['./shipment-information.component.scss']
})
export class ShipmentInformationComponent implements OnInit, OnDestroy {

  loading: boolean;
  shipment: ShipmentModel;
  shipmentDetailsSubscription: Subscription;

  showMoreReps: boolean;

  showMidColumn: boolean;
  printTemplates: any[];

  _currentDateTime: number;

  itemClassOptions: SettingsOptions[];
  nmfcOptions: SettingsOptions[];

  constructor(private router: Router, public authService: AuthService, public countriesService: CountriesService,
              private pageService: ShipmentDetailsService, private shipmentsService: ShipmentsService, private dialog: MatDialog,
              private snackBar: MatSnackBar, private shippingService: ShippingService) { }

  ngOnInit() {
    this.loading = true;
    this._currentDateTime = (new Date().valueOf()) / 1000;
    this.shipmentDetailsSubscription = this.pageService.shipmentDetails.subscribe((shipment: ShipmentModel) => {
      if (shipment) {
        this.shipment = shipment;
        this.shippingService.getShippingSettings().toPromise().then((shippingSettings: any) => {
          this.itemClassOptions = shippingSettings.itemClassOptions;
          this.nmfcOptions = shippingSettings.nmfcOptions;
          this.printTemplates = shippingSettings.printTemplates.concat(this.prepareCustomPrints());
          this.loading = false;
        }).catch((res) => {
          this.snackBar.open(res.error?.message || 'There was an error retrieving print templates', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
        });
      }
    });
  }

  ngOnDestroy() {
    this.shipmentDetailsSubscription.unsubscribe();
  }

  _timeIsPassed(time) {
    return time > this._currentDateTime;
  }

  private prepareCustomPrints(): Partial<PrintTemplate>[] {
    const prints = [{
      description: 'Packing Labels',
      callback: (() => {
        this.printLabels('PACKING');
      }).bind(this)
    }];

    if (this.shipment.shipunits.find((unit) => !!unit.labelzpl)) {
      prints.push({
        description: 'Shipping Labels',
        callback: (() => {
          this.printLabels('SHIPPING');
        }).bind(this)
      });
    }

    return prints;
  }

  private printLabels(type: 'PACKING' | 'SHIPPING') {
    const dialogRef = this.dialog.open(DialogComponent, {
      data: {
        header: `Print ${ type === 'PACKING' ? 'Packing Labels' : 'Shipping Labels' }`,
        inputs: [{
          name: 'destination',
          placeholder: 'Destination',
          type: 'select',
          value: 'pdf',
          validators: Validators.required,
          options: [{ label: 'Save as PDF', value: 'pdf' }, { label: 'Zebra Printer', value: 'zpl' }]
        }, {
          name: 'labels',
          placeholder: 'Labels',
          type: 'select',
          value: 'ALL',
          validators: Validators.required,
          options: [{ label: 'All', value: 'ALL' }].concat(this.shipment.shipunits.map(unit => Object.assign({ label: unit.unit, value: unit.unit })))
        }, {
          name: 'copies',
          placeholder: 'Copies',
          type: 'number',
          value: 1,
          validators: Validators.required
        }],
        buttons: [{
          text: 'Cancel',
          role: 'cancel'
        }, {
          text: 'Print',
          color: 'accent',
          role: 'submit'
        }]
      },
      disableClose: true,
      panelClass: 'dialog-size-small'
    });

    dialogRef.afterClosed().subscribe((response: any) => {
      if (!response) { return; }

      const format = response.values.destination;
      const shipunit = response.values.labels === 'ALL' ? null : response.values.labels;
      const count = response.values.copies;

      const apiRequest = (type === 'PACKING') ? this.shipmentsService.getPackingLabels(this.shipment, format, shipunit, count) :
                                                this.shipmentsService.getShippingLabels(this.shipment, format, shipunit, count);

      apiRequest.subscribe((data) => {
        if (data) {
          if (format === 'pdf') { this.downloadLabelsPdf(data); }
          if (format === 'zpl') { this.printZPL(data); }
        }
      });
    });
  }

  private downloadLabelsPdf(response) {
    const downloadLink = document.createElement('a');
    downloadLink.href = window.URL.createObjectURL(new Blob([response.body], { type: (response.headers as HttpHeaders).get('Content-Type') }));
    downloadLink.download = (response.headers as HttpHeaders).get('File-Name');
    downloadLink.click();
  }

  private printZPL(response) {
    BrowserPrint.getDefaultDevice('printer', (printer) => {
      if (printer && printer.connection) {
        printer.send(response);
      } else {
        this.snackBar.open('No default printer found. Please contact system administrator.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white'] });
      }
    }, (err) => {
      this.snackBar.open('An error occured while attempting to connect to your Zebra Printer.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white'] });
    });
  }

  openItemInventoryModal(itemId: string): void {
    this.dialog.open(ItemInventoryModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '700px',
      data: itemId
    });
  }

  openShipmentEditBasicInfoModal() {
    const dialogRef = this.dialog.open(ShipmentEditBasicInfoComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: { shipment: this.shipment }
    });

    dialogRef.afterClosed().subscribe((shipment?: ShipmentModel | undefined) => {
      if (shipment) {
        this.shipment = shipment;
        this.pageService.shipmentDetails.next(this.shipment);
      }
    });
  }

  openShipmentEditBol() {
    const dialogRef = this.dialog.open(ShipmentEditBolComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {
        shipment: this.shipment,
        itemClassOptions: this.itemClassOptions,
        nmfcOptions: this.nmfcOptions
      }
    });

    dialogRef.afterClosed().subscribe((shipment?: ShipmentModel | undefined) => {
      if (shipment) {
        this.shipment = shipment;
        this.pageService.shipmentDetails.next(this.shipment);
      }
    });
  }

  mapTableData(tableData, firstFiveOnly) {
    if (firstFiveOnly) {
      return tableData.slice(0, 5);
    }

    return tableData;
  }

  _hasEdit(shipment: ShipmentModel) {
    return ((shipment.status !== 'SHIPPED') && this.authService.isAllowed('shipments.methods.update'));
  }

  _hasPrint(shipment: ShipmentModel){
    return true;
  }

  _hasStatusPacked(shipment: ShipmentModel) {
    if (shipment.status === 'PACKED') {
      return true;
    }
  }

  _hasStatusToBeInv(shipment: ShipmentModel) {
    if (shipment.status === 'TOBEINV') {
      return true;
    }
  }

  showRevertFromPackedDialog() {
    this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        header: 'Revert Shipment from Packed',
        content: '<span class="fs-18">Are you sure you want to revert this shipment\'s status from Packed?</span>',
        panelClass: 'dialog-size-small',
        buttons: [
          { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
          { text: 'Yes', color: 'accent', handler: () => {
              this.loading = true;
              const orderId = this.shipment.ordno;
              this.shipmentsService.cancel(this.shipment).toPromise().then((res) => {
                this.pageService.shipmentDetails.next(res);
                this.router.navigate(['warehouse', 'shipping', 'orders', orderId]);
              }).catch(e => {
                this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white']});
              }).finally(() => this.loading = false);
            }
          }
        ]
      }
    });
  }

  showRevertFromInvoicingDialog() {
    this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        header: 'Revert Shipment from Invoicing',
        content: '<span class="fs-18">Are you sure you want to revert this shipment\'s status from Invoicing?</span>',
        panelClass: 'dialog-size-small',
        buttons: [
          { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
          { text: 'Yes', color: 'accent', handler: () => {
              this.loading = true;
              this.shipmentsService.uninvoice(this.shipment).toPromise().then((res) => {
                this.pageService.shipmentDetails.next(res);
              }).catch(e => {
                this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white']});
              }).finally(() => this.loading = false);
            }
          }
        ]
      }
    });
  }

  showUpdateToInvoicingDialog() {
    const dialogRef = this.dialog.open(ShipmentUpdateToInvComponent, {
        panelClass: 'dialog-size-large',
        disableClose: true,
        data: {
          shipment: this.shipment,
          customer: this.shipment.custno
        }
      }
    );
    dialogRef.afterClosed().subscribe((shipment?: ShipmentModel | undefined) => {
      if (shipment) {
        this.shipment = shipment;
        this.pageService.shipmentDetails.next(shipment);
      }
    });
  }

  showUpdateToShippedDialog() {
    const dialogRef = this.dialog.open(ShipmentUpdateToShippedComponent, {
        panelClass: 'dialog-size-medium',
        disableClose: true,
        data: {shipment: this.shipment}
      }
    );
    dialogRef.afterClosed().subscribe((shipment?: ShipmentModel | undefined) => {
      if (shipment) {
        this.shipment = shipment;
        this.pageService.shipmentDetails.next(shipment);
      }
    });
  }

}
