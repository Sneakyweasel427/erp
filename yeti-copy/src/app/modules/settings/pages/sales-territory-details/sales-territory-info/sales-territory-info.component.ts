import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { lastValueFrom, Subscription } from 'rxjs';

import { ConfirmActionComponent } from '../../../../../shared/components/confirm-action/confirm-action.component';
import { SalesTerritoryModel } from '../../../models/sales-territory.model';
import { SalesTerritoryDetailsService } from '../sales-territory-details.service';
import { CountriesService } from 'src/app/shared/services';
import { SalesTerritoriesService } from '../../../services/sales-territories.service';
import { SalesTerritoryEditBasicInfoComponent } from './edit-basic-info/edit-basic-info.component';

@Component({
    selector: 'app-sales-territory-info',
    templateUrl: './sales-territory-info.component.html',
    styleUrls: ['./sales-territory-info.component.scss']
})
export class SalesTerritoryInfoComponent implements OnInit, OnDestroy {

    loading: boolean;
    isColVisible: boolean;

    salesTerritory: SalesTerritoryModel;
    salesTerritoryDetailsSubscription: Subscription;

    constructor(private pageService: SalesTerritoryDetailsService, private salesTerritoriesService: SalesTerritoriesService, private dialog: MatDialog,
                private snackBar: MatSnackBar, public countriesService: CountriesService, private router: Router) { }

    ngOnInit(): void {
        this.loading = true;

        this.salesTerritoryDetailsSubscription = this.pageService.salesTerritoryDetails.subscribe((salesTerritory: SalesTerritoryModel) => {
            if (salesTerritory) {
                this.salesTerritory = salesTerritory;
                this.loading = false;
            }
        });
    }

    ngOnDestroy() {
        this.salesTerritoryDetailsSubscription.unsubscribe();
    }

    openDeleteModal() {
        const dialogRef = this.dialog.open(ConfirmActionComponent, {
            disableClose: true,
            data: {
                header: 'Delete territory',
                pattern: 'delete',
                patternLabel: `Type "delete" to delete this territory`
            }
        });

        lastValueFrom(dialogRef.afterClosed()).then((confirmed: boolean) => {
            if (confirmed) {
                this.loading = true;
                lastValueFrom(this.salesTerritoriesService.deleteSalesTerritory(this.salesTerritory._id)).then(() => {
                    this.router.navigate(['settings', 'sales-territories'], {});
                    this.snackBar.open(`The territory was deleted successfully.`, null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
                }).catch((res: any) => {
                    this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
                    this.loading = false;
                });
            }
        });
    }

      openEditModal() {
        const dialogRef = this.dialog.open(SalesTerritoryEditBasicInfoComponent, {
          disableClose: true,
          panelClass: 'dialog-size-medium',
          data: { salesTerritory: this.salesTerritory}
        });

        lastValueFrom(dialogRef.afterClosed()).then((salesTerritory?: SalesTerritoryModel | undefined) => {
          if (salesTerritory) { this.pageService.salesTerritoryDetails.next(salesTerritory); }
        });
      }
}
