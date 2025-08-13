import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';

import { SalesRepModel } from '../../../models/sales-rep.model';
import { SalesRepDetailsService } from '../sales-rep-details.service';
import { SalesTerritoryModel } from '../../../models/sales-territory.model';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { SalesTerritoriesService } from '../../../services/sales-territories.service';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { Router } from '@angular/router';

@Component({
    selector: 'app-sales-rep-territories',
    templateUrl: './sales-rep-territories.component.html',
    styleUrls: ['./sales-rep-territories.component.scss']
})
export class SalesRepTerritoriesComponent implements OnInit, OnDestroy {

    @ViewChild('templateGroups') templateGroups: TemplateRef<any>;
    @ViewChild('templateZipcodes') templateZipcodes: TemplateRef<any>;

    loading: boolean;

    salesRep: SalesRepModel;
    salesRepDetailsSubscription: Subscription;
    collection: CollectionHandler<SalesTerritoryModel>;
    selectedTerritory: SalesTerritoryModel;

    constructor(private pageService: SalesRepDetailsService, private salesTerritoriesService: SalesTerritoriesService, private dialog: MatDialog, private router: Router) { }

    ngOnInit(): void {
        this.loading = true;

        this.collection = this.salesTerritoriesService.getCollectionHandler();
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

    onRequest() {
        this.collection.setFilter(`repcode eq ${this.salesRep._id}`);
    }

    goToDetails(event, id: string) {
        if (window.getSelection().toString() === '') {
            if (event.ctrlKey || event.metaKey) {
                window.open('/settings/sales-territories/' + id, '_blank');
            } else {
                this.router.navigate(['settings', 'sales-territories', id], {});
            }
        }
    }

    openGroupsModal(salesTerritory: SalesTerritoryModel) {
        this.selectedTerritory = salesTerritory;
        this.dialog.open(DialogComponent, {
            panelClass: 'dialog-size-medium',
            data: {
                header: 'Customer Groups',
                content: this.templateGroups
            },
            disableClose: true
        });
    }

    openZipcodesModal(salesTerritory: SalesTerritoryModel) {
        this.selectedTerritory = salesTerritory;
        this.dialog.open(DialogComponent, {
            panelClass: 'dialog-size-medium',
            data: {
                header: 'Zipcodes',
                content: this.templateZipcodes
            },
            disableClose: true
        });
    }
}
