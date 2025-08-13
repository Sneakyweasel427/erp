import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import {DialogComponent} from '../../../../shared/components/dialog/dialog.component';
import {MatSnackBar} from '@angular/material/snack-bar';
import {OrderModel} from '../../../sales/models';
import {OrdersService} from '../../../sales/services';
import {CustomerModel} from '../../../customers/models';
import {CustomersService} from '../../../customers/services';
import {CollectionHandler} from '../../../../core/models/collection-handler.model';

@Component({
  selector: 'app-invoice-order-form',
  templateUrl: './invoice-order-form.component.html',
  styleUrls: ['./invoice-order-form.component.scss']
})
export class InvoiceOrderFormComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Output() orderSelected: EventEmitter<any> = new EventEmitter<any>();
  orderSearchResults: OrderModel[];
  orderSearchDialog: MatDialogRef<DialogComponent>;
  searchingOrders: boolean;

  order: OrderModel;
  customer: CustomerModel;

  collectionHandler: CollectionHandler<OrderModel>;
  constructor(private snackBar: MatSnackBar, private ordersService: OrdersService, public dialog: MatDialog, private customersService: CustomersService) {}
  ngOnInit(): void {}
  searchForOrders(templateRef, searchValue: string | null) {
    this.searchingOrders = true;
    this.formGroup.get('ordno').disable();
    this.collectionHandler = this.ordersService.getCollectionHandler();
    this.collectionHandler.setFilter('type ne quote and backordnet gt 0 and status ne CANCELED and status ne HOLD and status ne PENDING').setSearch(searchValue).request().then((orders: OrderModel[]) => {
      if (orders.length === 1) {
        this.selectOrder(orders[0]);
      } else {
        this.orderSearchDialog = this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Select Order',
            content: templateRef
          }
        });
        this.orderSearchResults = orders;
        this.orderSearchDialog.afterClosed().toPromise().then(() => this.orderSearchResults = null);
      }
    }).catch((res: any) => {
      this.snackBar.open(res.error?.messsage || 'There was an error', null, {panelClass: ['bg-accent-600', 'text-white'], duration: 6000});
    }).finally(() => {
      this.searchingOrders = false;
      this.formGroup.get('ordno').enable();
    });
  }
  selectOrder(order: OrderModel) {
    this.order = order;
    this.customersService.getCustomer(order.custno).toPromise().then((customer) => this.customer = customer);
    this.formGroup.get('ordno').setValue(order._id);
    this.orderSelected.emit(order);
    if (this.orderSearchDialog) {
      this.orderSearchDialog.close();
    }
  }

  clearOrder() {
    this.formGroup.get('ordno').setValue('');
    this.order = null;
    this.orderSelected.emit();
  }

}
