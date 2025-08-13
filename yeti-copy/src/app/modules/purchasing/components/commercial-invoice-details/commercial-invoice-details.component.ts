import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { lastValueFrom, tap } from 'rxjs';

import { AuthService } from '../../../../core/services';
import { CommercialInvoiceModel } from '../../models/commercial-invoice.model';
import { CommercialInvoicesService } from '../../services/commercial-invoices.service';
import { CountriesService } from '../../../../shared/services';
import { CIEditDetailsComponent } from './edit-details/edit-details.component';
import { CIEditItemsComponent } from './edit-items/edit-items.component';
import { ConfirmActionComponent } from 'src/app/shared/components/confirm-action/confirm-action.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

@Component({
  selector: 'app-commercial-invoice-details',
  templateUrl: './commercial-invoice-details.component.html',
  styleUrls: ['./commercial-invoice-details.component.scss']
})
export class CommercialInvoiceDetailsComponent implements OnInit {

  private _commercialInvoice: CommercialInvoiceModel;
  @Input() set commercialInvoice(value: CommercialInvoiceModel | undefined | null) {
    this._commercialInvoice = value;
    this.loading = !value;
  }
  get commercialInvoice(): CommercialInvoiceModel {
    return this._commercialInvoice;
  }

  @Output() updated: EventEmitter<CommercialInvoiceModel> = new EventEmitter();

  loading: boolean;
  showMidColumn: boolean;
  printTemplates: any[];

  constructor(private ciService: CommercialInvoicesService, public countriesService: CountriesService, public authService: AuthService,
              private dialog: MatDialog, private snackBar: MatSnackBar, private router: Router) { }

  ngOnInit() {
    this.loading = true;
    this.ciService.getSettings().pipe(tap((settings: any) => this.printTemplates = settings.printTemplates)).toPromise().then(() => {
      this.loading = false;
    });
  }

  getCurrentDate() {
    return (Math.floor(new Date().getTime() / 1000));
  }

  _hasEdit() {
    return this.authService.isAllowed('poshipments.methods.update');
  }

  _hasDelete() {
    return this.commercialInvoice.status === "POSTED" && this.authService.isAllowed('poshipments.methods.delete');
  }

  openCIEditDetails() {
    const dialogRef = this.dialog.open(CIEditDetailsComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: { commercialInvoice: this.commercialInvoice }
    });

    lastValueFrom(dialogRef.afterClosed()).then((commercialInvoice?: CommercialInvoiceModel | undefined) => {
      if (commercialInvoice) { this.updated.emit(commercialInvoice); }
    });
  }

  deleteCi(){
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      disableClose: true,
      data: {
        header: 'Delete '+ this.commercialInvoice._id,
        pattern: 'delete',
        patternLabel: 'Type "delete" to delete this commercial invoice'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
        if (confirmed) {
          this.ciService.delete(this.commercialInvoice._id).toPromise()
            .then(() => {
              this.snackBar.open('Commercial Invoice was successfully removed.', '', { duration: 3000 });
              this.router.navigate(['purchasing','shipments','list']);
            })
            .catch((res:any) => this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000 }));
        }
      });
  }

  openCIEditItems() {
    const dialogRef = this.dialog.open(CIEditItemsComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: { commercialInvoice: this.commercialInvoice }
    });

    lastValueFrom(dialogRef.afterClosed()).then((commercialInvoice?: CommercialInvoiceModel | undefined) => {
      if (commercialInvoice) { this.updated.emit(commercialInvoice); }
    });
  }
}
