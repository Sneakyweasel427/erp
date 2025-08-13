import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { merge, Subscription, forkJoin, of, lastValueFrom } from 'rxjs';
import { tap } from 'rxjs/operators';

import { SalesTerritoryModel } from '../../models/sales-territory.model';
import { LayoutService } from '../../../../layout/layout.service';
import { SalesTerritoriesService } from '../../services/sales-territories.service';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { CustomerGroupModel } from '../../../customers/models';
import { CustomerGroupsService } from '../../../customers/services';
import { Country } from 'src/app/shared/interfaces';
import { SalesRepModel } from '../../models/sales-rep.model';
import { CountriesService } from 'src/app/shared/services';
import { SalesRepsService } from '../../services/sales-reps.service';
import { SalesTerritoryFormsService } from '../../forms/sales-territory-forms.service';

@Component({
    selector: 'app-sales-territory-create',
    templateUrl: './sales-territory-create.component.html'
})
export class SalesTerritoryCreateComponent implements OnInit, OnDestroy {

    loading: boolean;
    saving: boolean;

    // Dependencies
    countries: Country[];
    salesReps: SalesRepModel[];
    customerGroups: CustomerGroupModel[];

    formBasicInfo: FormGroupTyped<Partial<SalesTerritoryModel>>;
    formsChanged: boolean;
    formChangesSub: Subscription;

    constructor(private layoutService: LayoutService, private salesTerritoryFormsService: SalesTerritoryFormsService, private salesTerritoriesService: SalesTerritoriesService,
                private countriesService: CountriesService, private salesRepsService: SalesRepsService, private customerGroupsService: CustomerGroupsService,
                private dialog: MatDialog, private router: Router, private snackBar: MatSnackBar) { }

    ngOnInit() {
        this.layoutService.setPageDetails({
            pageTitle: 'New Sales Territory'
        });

        this.fetchFormsRequiredData();
        this.formBasicInfo = this.salesTerritoryFormsService.getBasicInfoForm();

        this.formChangesSub = merge(this.formBasicInfo.valueChanges).subscribe(() => {
            this.formsChanged = true;
        });
    }

    ngOnDestroy() {
        this.formChangesSub.unsubscribe();
    }

    fetchFormsRequiredData() {
        this.loading = true;

        lastValueFrom(forkJoin([
            of(this.countriesService.getCountries()).pipe(tap(countries => this.countries = countries)),
            this.salesRepsService.getAllSalesReps().pipe(tap(salesReps => this.salesReps = salesReps)),
            this.customerGroupsService.getCustomerGroups().pipe(tap(groups => this.customerGroups = groups))
        ]))
        .then(() => this.loading = false)
        .catch((res: any) => {
            const snackBarRef = this.snackBar.open(res.error.message || 'There was an error', 'Retry', { panelClass: ['bg-accent-600', 'text-white'] });
            lastValueFrom(snackBarRef.onAction()).then(() => this.fetchFormsRequiredData());
        });
    }

    cancelCreate(): void {
        if (this.formsChanged) {
            this.dialog.open(DialogComponent, {
                panelClass: 'dialog-size-auto',
                data: {
                    content: '<span class="fs-18">Are you sure you want to cancel?</span>',
                    panelClass: 'dialog-size-small',
                    buttons: [
                        { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
                        { text: 'Yes', color: 'accent', handler: () => { this.router.navigate(['sales-territories']); } }
                    ]
                }
            });
        } else {
            this.router.navigate(['sales-territories']);
        }
    }

    handleSave() {
        if (this.formBasicInfo.invalid) {
            this.formBasicInfo.markAllAsTouched();
            return;
        }

        this.saving = true;

        const salesTerritory = new SalesTerritoryModel()
            .hydrate(this.formBasicInfo.value);

        lastValueFrom(this.salesTerritoriesService.createSalesTerritory(salesTerritory)).then((newSalesTerritory: SalesTerritoryModel) => {
            setTimeout(() => {
                this.router.navigate([`settings/sales-territories/${newSalesTerritory._id}`], {});
            });
        }).catch((res: any) => {
            this.snackBar.open(res.error.message || 'Territory could not be created. Please try again later!', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        }).finally(() => this.saving = false);
    }
}
