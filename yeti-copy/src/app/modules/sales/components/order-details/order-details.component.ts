import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Validators } from '@angular/forms';
import { lastValueFrom } from 'rxjs';

import { LineItemModel, OrderModel } from '../../models';
import { OrdersService } from '../../services';
import { ConfirmActionComponent } from '../../../../shared/components/confirm-action/confirm-action.component';
import { OrderEditBasicInfoComponent } from './order-edit-basic-info/order-edit-basic-info.component';
import { OrderEditSalesRepsComponent } from './order-edit-sales-reps/order-edit-sales-reps.component';
import { OrderAddCreditCardComponent } from './order-add-credit-card/order-add-credit-card.component';
import { OrderItemsEditComponent } from './order-items-edit/order-items-edit.component';
import { CountriesService } from '../../../../shared/services';
import { ItemInventoryModalComponent } from '../../../inventory/components/item-inventory/item-inventory-modal.component';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { OrderStatusPreviewComponent } from '../order-status-preview/order-status-preview.component';
import { CustomersService } from 'src/app/modules/customers/services';
import { CustomerModel } from 'src/app/modules/customers/models';
import { AuthService } from 'src/app/core/services/auth.service';
import { PrintService } from 'src/app/modules/print/services/print.service';
import { LabelValue } from '../../models/order.model';
import { OrderPoStatusPreviewComponent } from '../order-po-status-preview/order-po-status-preview.component';

@Component({
  selector: 'app-order-details',
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.scss']
})
export class OrderDetailsComponent implements OnInit, OnDestroy {

  @Input() order: OrderModel;
  @Input() readonly: boolean;

  @Output() updated: EventEmitter<OrderModel> = new EventEmitter();
  
  @ViewChild('approveOrder') approveOrderTemplate: TemplateRef<any>;
  @ViewChild('convertQuoteToOrder') convertQuoteToOrderTemplate: TemplateRef<any>;
  @ViewChild('sendConfirmationEmail') sendConfirmationEmailTemplate: TemplateRef<any>;
  @ViewChild('cancelOrder') cancelOrderTemplate: TemplateRef<any>;
  @ViewChild('changeCustomer') changeCustomerTemplate: TemplateRef<any>;
  

  loading: boolean;
  searchingCustomers: boolean;
  isColVisible: boolean;
  showMoreReps: boolean;
  sendApproveEmailToCustomer:boolean = false;
  sendToCustomer: boolean = false;
  sendToSaleReps: boolean = false;
  additionalEmailAdress: boolean = false;
  includeCCAuth: boolean = false;
  sendCancelEmailToCustomer: boolean = false;
  additionalEmailsList: string;
  errorMessage: string;
  today = new Date('now');

  searchResults: CustomerModel[];
  customerSearchDialog: MatDialogRef<DialogComponent>;
  newCustomer: CustomerModel;
  saleRepsCommissionType: string;
  printTemplates: any[];
  holdCodes: LabelValue[];
  cancelCodes: LabelValue[];

  _currentDateTime: number;
  private dialogRef: MatDialogRef<any>;

  constructor(private ordersService: OrdersService, private dialog: MatDialog, private snackBar: MatSnackBar, private countriesService: CountriesService,
              private customersService: CustomersService, private authService: AuthService, private printService: PrintService) { }

  ngOnInit() {
    this.loading = true;
    this._currentDateTime = (new Date().valueOf()) / 1000;
    this.ordersService.getOrderSettings().toPromise().then((orderSettings) =>  {
        this.saleRepsCommissionType = orderSettings.saleRepsCommissionType;
        this.printTemplates = orderSettings.printTemplates;
        this.holdCodes = orderSettings.holdCodes;
        this.cancelCodes = orderSettings.cancelCodes;
        this.loading = false;
      }
    );
  }

  ngOnDestroy() {
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }

  mapTableData(tableData, firstFiveOnly) {
    if (firstFiveOnly) {
      return tableData.slice(0, 5);
    }

    return tableData;
  }

  setColumnVisibility() {
    this.isColVisible === undefined ? this.isColVisible = true : this.isColVisible = !this.isColVisible;
  }

  isLineItemCanceled(lineitem: LineItemModel) {
    return lineitem.qtybackord + lineitem.qtypacking + lineitem.qtyshipped === 0;
  }

  openItemInventoryModal(itemId: string): void {
    this.dialog.open(ItemInventoryModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '700px',
      data: itemId
    });
  }

  openOrderEditBasicInfoModal() {
    const dialogRef = this.dialog.open(OrderEditBasicInfoComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: { order: this.order }
    });

    dialogRef.afterClosed().subscribe((order?: OrderModel | undefined) => {
      if (order) {
        this.order = order;
        this.updated.emit(this.order);
      }
    });
  }

  openOrderEditSalesRep() {
    const dialogRef = this.dialog.open(OrderEditSalesRepsComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { order: this.order }
    });

    dialogRef.afterClosed().subscribe((order?: OrderModel | undefined) => {
      if (order) {
        this.order = order;
        this.updated.emit(this.order);
      }
    });
  }

  openOrderEditItems() {
    const dialogRef = this.dialog.open(OrderItemsEditComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: { order: this.order }
    });

    dialogRef.afterClosed().subscribe((order?: OrderModel | undefined) => {
      if (order) {
        this.order = order;
        this.updated.emit(this.order);
      }
    });
  }

  openNewCreditCardModal() {
    const dialogRef = this.dialog.open(OrderAddCreditCardComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { order: this.order }
    });

    dialogRef.afterClosed().subscribe((response: OrderModel['ccattached']) => {
      if (response) {
        this.order.ccattached = response;
        this.updated.emit(this.order);
      }
    });
  }

  removeCreditCard() {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      disableClose: true,
      data: {
        header: 'Delete card',
        pattern: 'delete',
        patternLabel: 'Type "delete" to delete this card'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        lastValueFrom(this.ordersService.deleteOrderCreditCard(this.order._id)).then((order?: OrderModel | undefined) => {
          lastValueFrom(this.ordersService.getOrder(this.order._id)).then((order) => {
            this.order = order;
            this.updated.emit(this.order);
            this.snackBar.open('Credit Card was deleted successfully.', '', { duration: 3000, panelClass: ['bg-success', 'text-white'] });
          });
        }).catch((res: any) => this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000, panelClass: ['bg-error', 'text-white'] }));
      }
    });
  }

  _hasQuoteApprove(order: OrderModel) {
      return (order.function === 'PENDING' && order.type === 'quote') && this.authService.isAllowed('orders.properties.orderApprove.create');
  }
  _hasConvertToOrder(order: OrderModel) {
      return (order.type === 'quote' && order.function !== 'CONVERTED' && (new Date().valueOf() / 1000 <= order.canceltime)) &&
              this.authService.isAllowed('orders.methods.create');
  }
  _hasConvertToQuote(order: OrderModel) {
    return (order.type === 'order' && order.function === 'PENDING') && this.authService.isAllowed('orders.methods.create');
  }
  _hasChangeCustomer(order: OrderModel) {
      return ((order.function === 'PENDING' || (order.type === 'quote' && order.function !== 'CANCELED' && order.function !== 'CONVERTED')) && this.authService.isAllowed('orders.properties.custno.update'));
  }
  _hasCancelQuote(order: OrderModel) {
    return (order.type === 'quote' && order.function !== 'CANCELED' && order.function !== 'CONVERTED') &&
            this.authService.isAllowed('orders.methods.update');
  }
  _hasCancelOrder(order: OrderModel) {
    return ((order.type === 'order' || order.type === 'replacement') && this.authService.isAllowed('orders.methods.update')) &&
           (order.function === 'PENDING' || order.function === 'HOLD' || order.function === 'APPROVED' || order.function === 'SNOOZED');
  }
  _hasReopenOrder(order: OrderModel) {
    return (order.function === 'CANCELED') && this.authService.isAllowed('orders.methods.update');
  }
  _hasApproveOrder(order: OrderModel) {
    return (order.type === 'order' || order.type === 'replacement') &&
            this.authService.isAllowed('orders.methods.update') &&
            order.function === 'PENDING' &&
            (this.authService.isAllowed('orders.properties.orderApprove.create'));
  }
  _hasHoldOrder(order: OrderModel) {
      return (order.type === 'order' || order.type === 'replacement') &&
              this.authService.isAllowed('orders.methods.update') &&
              (order.function === 'APPROVED' || order.function === 'PARTSHP' || order.function === 'HOLD') &&
              (this.authService.isAllowed('orders.properties.orderApprove.create'));
  }
  _hasReleaseOrder(order: OrderModel) {
    return (order.type === 'order' || order.type === 'replacement') &&
            (order.function === 'HOLD') &&
            this.authService.isAllowed('orders.methods.update') &&
            (this.authService.isAllowed('orders.properties.orderApprove.create'));
  }
  _hasSnoozeOrder(order: OrderModel) {
      return (order.function === 'HOLD') &&
              this.authService.isAllowed('orders.methods.update') &&
              (this.authService.isAllowed('orders.properties.orderApprove.create'));
  }
  _hasUnsnoozeOrder(order: OrderModel) {
    return (order.type === 'order' || order.type === 'replacement') &&
            this.authService.isAllowed('orders.methods.update') &&
            order.snoozeUntil > 0 &&
            (this.authService.isAllowed('orders.properties.orderApprove.create'));
  }
  _hasSendConfirmation(order: OrderModel) {
      return (
        (order.type === 'quote' 
        && ((new Date().valueOf()) / 1000 <= order.canceltime) 
        && order.function !== 'CANCELED' 
        && order.function !== 'PENDING'
        )
        || ((order.type === 'order' 
            || order.type === 'replacement') 
            && (order.function === 'APPROVED'
                || order.function === 'PARTSHP' 
                || order.function === 'COMPLETE'
                || order.function === 'HOLD'
                )
            )
        );
  }
  _hasCheckShipping(order: OrderModel) {
    return (order.type !== 'quote') && (order.function !== 'CANCELED');
  }
  _hasPrint(order: OrderModel) {
      return order.function !== 'CANCELED' && (order.type !== 'quote'  || (order.type === 'quote' && new Date().valueOf() / 1000 <= order.canceltime));
  }
  _hasDownload(order: OrderModel) {
    return order.function !== 'CANCELED' && (order.type !== 'quote'  || (order.type === 'quote' && new Date().valueOf() / 1000 <= order.canceltime));
  }
  _hasEdit(order) {
    return (order.type === 'quote' && order.function !== 'CONVERTED' && order.function !== 'CANCELED' && this.authService.isAllowed('orders.methods.update')) ||
           (order.type !== 'quote' && order.function !== 'COMPLETE' && order.function !== 'CANCELED' && this.authService.isAllowed('orders.methods.update'));
  }

  _timeIsPassed(time) {
    if (time === 0) {
      return true;
    }
    return time > this._currentDateTime;
  }

  _hasCreatePo(order){
    return order.vendorpo?.length === 0 && order.type !== 'quote' && order.function !== 'COMPLETE' && order.function !== 'CANCELED' && this.authService.isAllowed('purchases.methods.create');
  }
  _hasCheckPoStatus(order) {
    return order.vendorpo?.length !== 0  && order.type !== 'quote' && this.authService.isAllowed('purchases.methods.read');
  }

  showCreatePoDialog(){
    this.dialog.open(DialogComponent, {
      disableClose: true,
      data: {
        header: 'Create PO for ' + this.order._id,
        content: 'Are you sure you want to create a PO for '+ this.order._id + '?',
        buttons: [
          { text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel',  handler: () => {} },
          { text: 'Ok', color: 'accent', handler: () => this.createPoforOrder(this.order) }
        ]
      },
    });
  }

  createPoforOrder(order){
    this.loading = true;
    this.ordersService.createPo(order._id).toPromise().then((newOrder: OrderModel) => {
      this.order = newOrder;
      this.updated.emit(this.order);
      this.snackBar.open('PO was successfully created', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
    }).finally(() => this.loading = false);

  }

  showPoStatusDialog(){
    this.dialogRef = this.dialog.open(OrderPoStatusPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      width: '700px',
      panelClass: 'full-width-content',
      data: { orderId: this.order._id }
    });
  }

  showApproveOrderDialog() {
    this.sendApproveEmailToCustomer = false;
    this.dialog.open(DialogComponent, {
      disableClose: true,
      data: {
        header: 'Approve order',
        content: this.approveOrderTemplate,
        buttons: [
          { text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel', handler: () => {this.sendApproveEmailToCustomer = false}},
          { text: 'Ok', color: 'accent', handler: () => this.approveOrder(this.order) }
        ]
      },
    });
  }
  approveOrder(order){
    let options = {};

    this.loading = true;

    if (this.sendApproveEmailToCustomer) {
      options = { to: 'everyone' }
    }
    this.ordersService.approve(order, options).toPromise().then((newOrder) => {
      this.order = newOrder;
      this.sendApproveEmailToCustomer = false;
      this.updated.emit(this.order);
      this.snackBar.open('Order was successfully approved', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
    }).finally(() => this.loading = false);
  }

  showApproveQuoteDialog(){
    this.sendApproveEmailToCustomer = false
    this.dialog.open(DialogComponent, {
      disableClose: true,
      data: {
        header: 'Approve quote',
        content: this.approveOrderTemplate,
        buttons: [
          { text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel',  handler: () => {this.sendApproveEmailToCustomer = false} },
          { text: 'Ok', color: 'accent', handler: () => this.approveQuote(this.order) }
        ]
      },
    });
  }
  approveQuote(order){
    let options = {};

    this.loading = true;

    if (this.sendApproveEmailToCustomer) {
      options = { to: 'everyone' }
    }
    this.ordersService.approveQuote(order, options).toPromise().then((newOrder) => {
      this.order = newOrder;
      this.sendApproveEmailToCustomer = false;
      this.updated.emit(this.order);
      this.snackBar.open('Quote was successfully approved', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
    }).finally(() => this.loading = false);
  }

  showCancelOrderDialog() {
    this.sendCancelEmailToCustomer = false;

    this.dialogRef = this.dialog.open(DialogComponent, {
      disableClose: true,
      panelClass: 'dialog-size-small',
      height: 'auto',
      data: {
        header: 'Cancel ' + this.order.type.toLowerCase(),
        content: this.cancelOrderTemplate,
        inputs: [
          {
            name: 'cancelCode',
            type: 'select',
            options: this.cancelCodes,
            placeholder: 'Select the reason for canceling ' + this.order.type.toLowerCase(),
            validators: [Validators.required]
          },
          {
            name: 'cancelReason',
            type: 'text',
            placeholder: 'Enter extra details',
            validators: [Validators.required]
          }
        ],
        buttons: [
          { text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel' },
          { text: 'Ok', role: 'submit', color: 'accent', handler: (data) => {
              this.cancelOrder(this.order, data.cancelCode, data.cancelReason);
            }
          }
        ]
      },
    });
  }

  cancelOrder(order, code, reason){
    let options = {};
    this.loading = true;

    if (this.sendCancelEmailToCustomer) {
      options = { to: 'everyone' }
    }
    this.ordersService.cancel(order, options, reason, code).toPromise().then((newOrder) => {
      this.order = newOrder;
      this.sendCancelEmailToCustomer = false;
      this.updated.emit(this.order);
      this.snackBar.open('Order was successfully canceled', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
    }).finally(() => this.loading = false);
  }

  showConvertToOrderDialog(){
    this.dialog.open(DialogComponent, {
      height: 'auto',
      data: {
        header: 'Convert to order',
        content: 'Are you sure you want to convert this quote?',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            cssClass: 'bg-primary-100'
          },
          {
            text: 'Yes',
            color: 'accent',
            handler: () => {
              this.loading = true;
              this.ordersService.convert(this.order).toPromise().then((newOrder) => {
                this.order = newOrder;
                this.updated.emit(this.order);
                this.snackBar.open('Order was successfully converted', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
              }).catch((res: any) => {
                this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
              }).finally(() => {
                this.loading = false;
              });
            }
          }
        ]
      }
    });
  }

  showConvertToQuoteDialog(){
    this.dialog.open(DialogComponent, {
      height: 'auto',
      data: {
        header: 'Convert to quote',
        content: 'Are you sure you want to convert this order?',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            cssClass: 'bg-primary-100'
          },
          {
            text: 'Yes',
            color: 'accent',
            handler: () => {
              this.loading = true;
              this.ordersService.convert(this.order).toPromise().then((newOrder) => {
                this.order = newOrder;
                this.updated.emit(this.order);
                this.snackBar.open('Order was successfully converted', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
              }).catch((res: any) => {
                this.snackBar.open(res.error.message || 'The order could not be converted', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
              }).finally(() => {
                this.loading = false;
              });
            }
          }
        ]
      }
    });
  }

  showSendConfirmationEmailDialog(){
    this.sendToCustomer = false;
      this.sendToSaleReps = false;
      this.additionalEmailAdress = false;
      this.includeCCAuth = false;
      this.additionalEmailsList = '';
    this.dialogRef = this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {
        header: 'Send confirmation email',
        content: this.sendConfirmationEmailTemplate,
        buttons: [
          { text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel',  handler: () => {
            } 
          },
          { text: 'Ok', color: 'accent', handler: () => this.sendConfirmationEmail(this.order) }
        ]
      },
    });
  }
  sendConfirmationEmail(order){
    let options = { to: '', others:[]};

    if (!this.sendToCustomer && !this.sendToSaleReps && !this.additionalEmailAdress) {
      this.snackBar.open('Please select at least one person to send the email', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
      
      this.dialogRef.close();
      return;
    }

    if (this.sendToCustomer) {
        options.to  = 'customer';
    }
    if (this.sendToSaleReps) {
        options.to  = 'salereps';
    }
    if (this.sendToCustomer && this.sendToSaleReps) {
        options.to = 'everyone';
    }
    if (this.additionalEmailAdress) {
        options.others = this.additionalEmailsList.replace(/\s/g,'').trim().split(",");
    }

    this.ordersService.sendConfirmation(order._id, options, this.includeCCAuth).toPromise().then(() => {
      this.snackBar.open('Confirmation order sent', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
    }).finally(() => {
      this.sendToCustomer = false;
      this.sendToSaleReps = false;
      this.additionalEmailAdress = false;
      this.includeCCAuth = false;
      this.additionalEmailsList = '';
    });

  }

  showCheckShippingStatusDialog(){
    this.dialogRef = this.dialog.open(OrderStatusPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      width: '700px',
      panelClass: 'full-width-content',
      data: { orderId: this.order._id }
    });
  }

  showHoldOrderDialog() {
    this.dialogRef = this.dialog.open(DialogComponent, {
      disableClose: true,
      panelClass: 'dialog-size-small',
      height: 'auto',
      data: {
        header: 'Hold order',
        inputs: [
          {
            name: 'holdCode',
            type: 'select',
            options: this.holdCodes,
            placeholder: 'Select the reason for puting order on hold',
            validators: [Validators.required]
          },
          {
            name: 'holdReason',
            type: 'text',
            placeholder: 'Enter extra details',
            validators: [Validators.required]
          }
        ],
        buttons: [
          { text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel' },
          { text: 'Ok', role: 'submit', color: 'accent', handler: (data) => {
              this.holdOrder(this.order, data.holdCode, data.holdReason);
            }
          }
        ]
      },
    });
  }

  holdOrder(order, code, reason) {
    this.loading = true;
    lastValueFrom(this.ordersService.hold(order, code, reason)).then((newOrder) => {
      this.order = newOrder;
      this.updated.emit(this.order);
      this.snackBar.open('Order was successfully updated', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
    }).finally(() => {
      this.loading = false;
    });
  }

  releaseOrder() {
    this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      height: 'auto',
      data: {
        header: 'Release order',
        content: 'Are you sure you want to release this order?',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            cssClass: 'bg-primary-100'
          },
          {
            text: 'Yes',
            color: 'accent',
            handler: () => {
              this.loading = true;
              this.ordersService.release(this.order).toPromise().then((newOrder) => {
                this.order = newOrder;
                this.updated.emit(this.order);
                this.snackBar.open('Order was successfully updated', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
              }).catch((res:any) => {
                this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
              }).finally(() => {
                this.loading = false
              });
            }
          }
        ]
      }
    });
  }

  unsnoozeOrder() {
    this.dialog.open(DialogComponent, {
      height: 'auto',
      data: {
        header: 'Unsnooze order',
        content: 'Are you sure you want to unsnooze this order?',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            cssClass: 'bg-primary-100'
          },
          {
            text: 'Yes',
            color: 'accent',
            handler: () => {
              this.loading = true;
              this.ordersService.unsnooze(this.order).toPromise().then((newOrder) => {
                this.order = newOrder;
                this.updated.emit(this.order);
                this.snackBar.open('Order was successfully updated', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
              }).catch((res:any) => {
                this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
              }).finally(() => {
                this.loading = false
              });
            }
          }
        ]
      }
    });
  }

  showSnoozeOrderDialog(){
    const value = new Date();
    if (this.order.snoozeUntil) {
      value.setTime(this.order.snoozeUntil * 1000);
    } else {
      value.setDate(value.getDate() + 1);
    }

    this.dialogRef = this.dialog.open(DialogComponent, {
      disableClose: true,
      height: 'auto',
      panelClass: 'dialog-size-small',
      data: {
        header: 'Snooze order',
        inputs: [{
          name: 'snoozedate', type: 'date', placeholder: 'Snooze until', value,
          validators: [Validators.required, (control: AbstractControl) => {
            return control.value.getTime() < (new Date()).getTime() ? { invalidDate: { value: control.value } } : null;
          }]
        }],
        buttons: [
          { text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel'},
          { text: 'Snooze', color: 'accent', role: 'submit', handler: (values) => {
              this.loading = true;
              this.ordersService.snooze(this.order,  values.snoozedate.getTime() / 1000).toPromise().then((newOrder) => {
                this.order = newOrder;
                this.updated.emit(this.order);
                this.snackBar.open('Order was successfully updated', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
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

  reopenOrder() {
    this.dialog.open(DialogComponent, {
      height: 'auto',
      data: {
        header: 'Reopen order',
        content: 'Are you sure you want to reopen this order?',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            cssClass: 'bg-primary-100'
          },
          {
            text: 'Yes',
            color: 'accent',
            handler: () => {
              this.loading = true;
              this.ordersService.reopen(this.order).toPromise().then((newOrder) => {
                this.order = newOrder;
                this.updated.emit(this.order);
                this.snackBar.open('Order was successfully reopend', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
              }).catch((res:any) => {
                this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
              }).finally(() => {
                this.loading = false
              });
            }
          }
        ]
      }
    });
  }

  showChangeCustomerDialog(){
    this.errorMessage = null;
    this.newCustomer= null;
    
    this.dialogRef = this.dialog.open(DialogComponent, {
      disableClose: true,
      height: 'auto',
      panelClass: 'dialog-size-small',

      data: {
        header: 'Change customer for ' + this.order._id,
        content: this.changeCustomerTemplate,
        buttons: [
          { 
            text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel'},
          { 
          text: 'Ok', 
          color: 'accent', 
          handler: () => {
            if (!this.newCustomer) {
              this.errorMessage = "Please select a new customer"
              return false;
            }
            this.loading = true;
            this.ordersService.changeCustomer(this.order, this.newCustomer._id).toPromise().then((newOrder) => {
              this.order = newOrder;
              this.updated.emit(this.order);
              this.snackBar.open('The order was successfully updated', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
            }).catch((res:any) => {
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
  searchForCustomers( templateRef, searchValue: string ) {
    this.searchingCustomers = true;
    const customersCollection = this.customersService.getCollectionHandler();
    customersCollection.search(searchValue).then((response: CustomerModel[]) => {
      this.searchResults = response;
      this.customerSearchDialog =  this.dialog.open(DialogComponent, {
        panelClass: 'full-width-content',
        disableClose: true,
        data: {
          header: 'Select Customer',
          content: templateRef
        }
      });
      this.searchingCustomers = false;
    });
  }

  selectCustomer(customer: CustomerModel) {
    this.newCustomer = customer;
    this.customerSearchDialog.close();
  }

  exportOrder() {
    const url = this.printService.getExportUrl('orders', this.order._id, {});
    this.printService.downloadFile(url.toString());
  }

  unlockOrder() {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      disableClose: true,
      data: {
        header: 'Unlock Order',
        description: `This order was locked by ${this.order._lock.userName ? this.order._lock.userName : 'another user'}. Are you sure you want to unlock?`,
        pattern: 'unlock',
        patternLabel: 'Type "unlock" to unlock this order'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.ordersService.unlockOrder(this.order._id).toPromise().then((order: OrderModel) => {
          this.order = order;
          this.snackBar.open('Order was unlocked successfully.', '', { duration: 3000 });
        }).catch((res: any) => this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000 }));
      }
    });
  }
}
