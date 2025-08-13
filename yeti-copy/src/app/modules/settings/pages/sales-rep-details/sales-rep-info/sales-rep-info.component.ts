import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { lastValueFrom, Subscription } from 'rxjs';

import { SalesRepModel } from '../../../models/sales-rep.model';
import { SalesRepDetailsService } from '../sales-rep-details.service';
import { SalesRepsService } from '../../../services/sales-reps.service';
import { CountriesService } from 'src/app/shared/services';
import { SalesRepEditBasicInfoComponent } from './edit-basic-info/edit-basic-info.component';

@Component({
  selector: 'app-sales-rep-info',
  templateUrl: './sales-rep-info.component.html',
  styleUrls: ['./sales-rep-info.component.scss']
})
export class SalesRepInfoComponent implements OnInit, OnDestroy {

  loading: boolean;
  isColVisible: boolean;

  salesRep: SalesRepModel;
  salesRepDetailsSubscription: Subscription;
  statuses: Observable<any>;

  constructor(private pageService: SalesRepDetailsService, private salesRepsService: SalesRepsService, private dialog: MatDialog,
              private snackBar: MatSnackBar, public countriesService: CountriesService) { }

  ngOnInit(): void {
    this.loading = true;

    this.statuses = this.salesRepsService.getStatuses();
    this.salesRepDetailsSubscription = this.pageService.salesRepDetails.subscribe((salesRep: SalesRepModel) => {
      if (salesRep) {
        this.salesRep = salesRep;
        this.loading = false;
      }
    });
  }

  ngOnDestroy() {
    this.salesRepDetailsSubscription.unsubscribe();
  }

  changeStatus(newStatus: string) {
    if (newStatus === this.salesRep.status) { return; }

    const previousStatus = this.salesRep.status;
    this.loading = true;
    this.salesRep.status = newStatus;
    lastValueFrom(this.salesRepsService.updateSalesRep(this.salesRep)).then((salesRep: SalesRepModel) => {
      this.pageService.salesRepDetails.next(salesRep);
      this.loading = false;
    }).catch((e) => {
      this.snackBar.open(e.error?.message || 'There was an error', '', { duration: 3000 });
      this.salesRep.status = previousStatus;
    }).finally(() => this.loading = false);
  }

  openSalesRepEditModal() {
    const dialogRef = this.dialog.open(SalesRepEditBasicInfoComponent, {
      disableClose: true,
      panelClass: 'dialog-size-medium',
      data: { salesRep: this.salesRep }
    });

    dialogRef.afterClosed().toPromise().then((salesRep?: SalesRepModel | undefined) => {
      if (salesRep) { this.pageService.salesRepDetails.next(salesRep); }
    });
  }
}
