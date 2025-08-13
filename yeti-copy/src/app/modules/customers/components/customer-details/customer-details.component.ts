import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatSelectChange } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';

import { CreditCardModel } from 'src/app/shared/models';
import { CompanyStatusModel, CustomerModel, SaleRepModel } from '../../models';
import { CustomerCreditRating, CustomerSaleRep } from '../../models/customer.model';
import { CustomerAddCreditCardComponent } from './customer-add-credit-card/customer-add-credit-card.component';
import { CustomersService, CompanyStatusService, SalesRepsService } from '../../services';
import { CustomerEditBasicInfoComponent } from './customer-edit-basic-info/customer-edit-basic-info.component';
import { CustomerEditSalesRepsComponent } from './customer-edit-sales-reps/customer-edit-sales-reps.component';
import { CustomerEditPaymentSettingsComponent } from './customer-edit-payment-settings/customer-edit-payment-settings.component';
import { CustomerEditCreditRatingComponent } from './customer-edit-credit-rating/customer-edit-credit-rating.component';
import { ConfirmActionComponent } from 'src/app/shared/components/confirm-action/confirm-action.component';
import { CustomerAddCreditRatingComponent } from './customer-add-credit-rating/customer-add-credit-rating.component';
import { CustomerEditGLProcessingSettingsComponent } from './customer-edit-gl-processing-settings/customer-edit-gl-processing-settings.component';
import { CountriesService } from 'src/app/shared/services';
import { CustomerEditEdiConnectionComponent } from './customer-edit-edi-connection/customer-edit-edi-connection.component';
import { AuthService } from 'src/app/core/services/auth.service';
import { OrdersService } from 'src/app/modules/sales/services';
import { SettingsModel } from 'src/app/modules/settings/models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-customer-details',
  templateUrl: './customer-details.component.html',
  styleUrls: ['./customer-details.component.scss']
})
export class CustomerDetailsComponent implements OnInit {

  @Input() readonly: boolean;

  private _customer: CustomerModel;
  @Input() set customer(value: CustomerModel | undefined | null) {
    this._customer = value;
    this.loading = !value;

    if (typeof value === 'object' && value?.hasOwnProperty('salereps')) {
      this.prepareCustomerSalesReps();
    }
    if (typeof value === 'object') {
      this.prepareCustomerCreditCards();
    }
  }
  get customer(): CustomerModel {
    return this._customer;
  }

  @Output() updated: EventEmitter<CustomerModel> = new EventEmitter();


  loading: boolean;
  statuses: CompanyStatusModel[];
  extendedSalesReps: SaleRepModel[] = [];
  creditCards: CreditCardModel[] = [];

  showMidColumn: boolean;
  showMoreCustomerReps: boolean;
  showMorePayments: boolean;
  showMoreRatings: boolean;
  saleRepsCommissionType: string;
  customerSettings: SettingsModel;

  constructor(private customersService: CustomersService, private countriesService: CountriesService, private dialog: MatDialog, private snackBar: MatSnackBar,
              private companyStatusService: CompanyStatusService, private salesRepsService: SalesRepsService, private authService: AuthService,
              private ordersService: OrdersService,private router: Router) { }

  ngOnInit() {
    this.loading = true;
    this.companyStatusService.getStatuses().toPromise().then((statuses) => this.statuses = statuses);
    this.customersService.getCustomerSettings().toPromise().then((customerSettings:SettingsModel) =>  {
      this.customerSettings = customerSettings;
    });
    this.ordersService.getOrderSettings().toPromise().then((orderSettings) =>  {
      this.saleRepsCommissionType = orderSettings.saleRepsCommissionType;
      this.loading = false;
    });
  }

  private prepareCustomerCreditCards() {
    this.customersService.getCustomerCards(this.customer?._id).toPromise().then((creditcards: CreditCardModel[]) => this.creditCards = creditcards);
  }

  private prepareCustomerSalesReps() {
    this.getExtendedSalesReps(this.customer.salereps.reps).toPromise().then((salesReps: any[]) => {
      this.extendedSalesReps = salesReps;
    });
  }

  private getExtendedSalesReps(salesReps: CustomerSaleRep[]) {
    const req = [];
    salesReps.forEach((customerRep) => {
      if (customerRep.repcode && customerRep.repcode.length) {
        req.push(this.salesRepsService.getSalesRep(customerRep.repcode).pipe(
          map((saleRep) => Object.assign({}, customerRep, { __repDetails: saleRep }))
        ));
      }
    });
    return forkJoin(req) as Observable<any[]>;
  }

  statusChanged(event: MatSelectChange) {
    this.loading = true;
    this.customersService.updateCustomerStatus(this.customer._id, event.value).toPromise().then((customer: CustomerModel) => {
      this._customer = customer;
      this.updated.emit(this.customer);
      this.loading = false;
    }).catch((res:any) => this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000 })).finally(()=> this.loading = false);
  }

  mapTableData(tableData, firstFiveOnly) {
    if (firstFiveOnly) {
      return tableData.slice(0, 5);
    }

    return tableData;
  }

  openCustomerEditModal() {
    const dialogRef = this.dialog.open(CustomerEditBasicInfoComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: { customer: this.customer }
    });

    dialogRef.afterClosed().subscribe((customer?: CustomerModel | undefined) => {
      if (customer) {
        this._customer = customer;
        this.updated.emit(this.customer);
      }
    });
  }

  openCustomerRepsModal() {
    const dialogRef = this.dialog.open(CustomerEditSalesRepsComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { customer: this.customer }
    });

    dialogRef.afterClosed().subscribe((customer?: CustomerModel | undefined) => {
      if (customer) {
        this._customer = customer;
        this.prepareCustomerSalesReps();
        this.updated.emit(this.customer);
      }
    });
  }

  /** Payment Settings and Credit Cards */

  openCustomerEditPaymentModal() {
    const dialogRef = this.dialog.open(CustomerEditPaymentSettingsComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: { customer: this.customer }
    });

    dialogRef.afterClosed().subscribe((customer?: CustomerModel | undefined) => {
      if (customer) {
        this._customer = customer;
        this.updated.emit(this.customer);
      }
    });
  }

  openNewCreditCardModal() {
    const dialogRef = this.dialog.open(CustomerAddCreditCardComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { customer: this.customer }
    });

    dialogRef.afterClosed().subscribe((newCreditCard?: CreditCardModel | undefined) => {
      if (newCreditCard) {
        this.prepareCustomerCreditCards();
      }
    });
  }

  removeCreditCard(creditCardId: string) {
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
        this.customersService.deleteCustomerCreditCard(this.customer._id, creditCardId).toPromise()
          .then(() => {
            this.creditCards = this.creditCards.filter((card: CreditCardModel) => card.id !== creditCardId);
            this.snackBar.open('Credit Card was deleted successfully.', '', { duration: 3000 });
          })
          .catch((res:any) => this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000 }));
      }
    });
  }

  /** Credit Ratings */

  openNewRatingModal() {
    const dialogRef = this.dialog.open(CustomerAddCreditRatingComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        customer: this.customer
      }
    });

    dialogRef.afterClosed().subscribe((customer?: CustomerModel | undefined) => {
      if (customer) {
        this._customer = customer;
        this.updated.emit(this.customer);
      }
    });
  }

  openCreditRatingInfoEditModal() {
    const dialogRef = this.dialog.open(CustomerEditCreditRatingComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        customer: this.customer
      }
    });

    dialogRef.afterClosed().subscribe((customer?: CustomerModel | undefined) => {
      if (customer) {
        this._customer = customer;
        this.updated.emit(this.customer);
      }
    });
  }

  removeCreditRating(creditRating: CustomerCreditRating) {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      disableClose: true,
      data: {
        header: 'Delete credit rating',
        pattern: 'delete',
        patternLabel: 'Type "delete" to delete this credit rating'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
        if (confirmed) {
          this.customer.creditratings.ratings = this.customer.creditratings.ratings.filter((item: CustomerCreditRating) => item !== creditRating);
          this.customersService.updateCustomerCreditRatings(this.customer._id, this.customer.creditratings).toPromise()
            .then(() => this.snackBar.open('Credit Rating was successfully removed.', '', { duration: 3000 }))
            .catch((res:any) => this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000 }));
        }
      });
  }

  /** EDI Integrations */

  openEditEDIntegrations() {
    const dialogRef = this.dialog.open(CustomerEditEdiConnectionComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {
        customer: this.customer
      }
    });
    dialogRef.afterClosed().subscribe((customer?: CustomerModel | undefined) => {
      if (customer) {
        this._customer = customer;
        this.updated.emit(this.customer);
      }
    });
  }

/** GL Processing */

  openEditGlProcessingModal() {
    const dialogRef = this.dialog.open(CustomerEditGLProcessingSettingsComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        customer: this.customer
      }
    });

    dialogRef.afterClosed().subscribe((customer?: CustomerModel | undefined) => {
      if (customer) {
        this._customer = customer;
        this.updated.emit(this.customer);
      }
    });
  }

  goToStatementPreview(customer) {
    const url = this.router.createUrlTree(['/', 'print', 'preview'], { queryParams: { resource: 'reports', identifier: 'customer-statement', custno: customer._id } });
    window.open(url.toString(), '_blank');
  }

  unlockCustomer() {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      disableClose: true,
      data: {
        header: 'Unlock Customer',
        description: `This customer was locked by ${this.customer._lock.userName ? this.customer._lock.userName : 'another user'}. Are you sure you want to unlock?`,
        pattern: 'unlock',
        patternLabel: 'Type "unlock" to unlock this customer'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.customersService.unlockCustomer(this.customer._id).toPromise().then((customer: CustomerModel) => {
          this.customer = customer;
          this.snackBar.open('Customer was unlocked successfully.', '', { duration: 3000 });
        }).catch((res: any) => this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000 }));
      }
    });
  }

}
