import { Component, OnInit, Inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UntypedFormArray } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { tap } from 'rxjs/operators';
import { forkJoin, lastValueFrom } from 'rxjs';

import { OrderModel } from '../../../models';
import { ItemLocationModel } from '../../../../inventory/models';
import { ItemPriceModel } from '../../../../inventory/models';
import { OrdersService } from '../../../services';
import { ItemsService } from '../../../../inventory/services';
import { OrderFormsService } from '../../../forms/order-forms.service';


interface ModalData {
  order: OrderModel;
}

@Component({
  selector: 'app-order-items-edit',
  templateUrl: './order-items-edit.component.html',
  styleUrls: ['./order-items-edit.component.scss']
})
export class OrderItemsEditComponent implements OnInit {

  formItemsMisc: FormGroupTyped<Partial<OrderModel>>;
  order: OrderModel;
  itemLocations: ItemLocationModel[];
  priceLists: ItemPriceModel[];

  loading: boolean;
  errorMessage: string;

  constructor(public dialogRef: MatDialogRef<OrderItemsEditComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private snackBar: MatSnackBar,
              private orderFormsService: OrderFormsService, private itemsService: ItemsService, private salesService: OrdersService) { }

  ngOnInit() {
    this.loading = true;

    this.formItemsMisc = this.orderFormsService.getItemsAndMiscsForm();

    this.salesService.getOrder(this.modalData.order._id, {lock: 'true'}).toPromise().then((order: OrderModel) => {
      this.order = order;
      this.fetchFormsRequiredData();
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    });
  }

  fetchFormsRequiredData() {
    forkJoin([
      this.itemsService.getItemsLocations().pipe(tap((itemLocations: ItemLocationModel[]) => this.itemLocations = itemLocations)),
      this.itemsService.getItemPriceList().pipe(tap((priceLists: ItemPriceModel[]) => this.priceLists = priceLists))
    ]).toPromise().then(() => {
      this.order.items.forEach(() => (this.formItemsMisc.get('items') as UntypedFormArray).push(this.orderFormsService.getLineItemForm()));
      this.order.misc.forEach(() => (this.formItemsMisc.get('misc') as UntypedFormArray).push(this.orderFormsService.getOrderMiscForm()));
      this.formItemsMisc.patchValue(this.order);
      this.formItemsMisc.markAllAsTouched();
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    this.formItemsMisc.markAllAsTouched();
    if (this.formItemsMisc.invalid) { return; }

    this.loading = true;

    this.order.items.forEach((item) => {
      item.unitprice = Number(item.unitprice);
    });
    
    this.order.misc.forEach((item) => {
      item.value = Number(item.value);
    });

    this.salesService.update(this.order).toPromise().then((newOrder) => {
      this.dialogRef.close(newOrder);
      this.snackBar.open('Order items were updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res: any) => {
      this.errorMessage = res.error?.message || 'Order items could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    lastValueFrom(this.salesService.getOrder(this.order._id, { lock: 'false' }));
    this.dialogRef.close();
  }
}
