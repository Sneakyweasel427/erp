import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';
import { forkJoin, lastValueFrom, of } from 'rxjs';

import { Country } from 'src/app/shared/interfaces';
import { CountriesService } from 'src/app/shared/services';
import { SalesTerritoryModel } from 'src/app/modules/settings/models/sales-territory.model';
import { SalesRepModel } from 'src/app/modules/settings/models/sales-rep.model';
import { SalesTerritoryFormsService } from 'src/app/modules/settings/forms/sales-territory-forms.service';
import { SalesTerritoriesService } from 'src/app/modules/settings/services/sales-territories.service';
import { SalesRepsService } from 'src/app/modules/settings/services/sales-reps.service';
import { CustomerGroupModel } from 'src/app/modules/customers/models';
import { CustomerGroupsService } from 'src/app/modules/customers/services';

interface ModalData {
    salesTerritory: SalesTerritoryModel | string;
}

@Component({
    selector: 'app-sales-territory-edit-basic-info',
    templateUrl: './edit-basic-info.component.html'
})
export class SalesTerritoryEditBasicInfoComponent implements OnInit {

    loading: boolean;
    errorMessage: string;

    // Dependencies
    countries: Country[];
    salesReps: SalesRepModel[];
    customerGroups: CustomerGroupModel[];

    salesTerritory: SalesTerritoryModel;
    formBasicInfo: FormGroupTyped<Partial<SalesTerritoryModel>>;

    constructor(private dialogRef: MatDialogRef<SalesTerritoryEditBasicInfoComponent>, private salesTerritoryFormService: SalesTerritoryFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
                private countriesService: CountriesService, private salesTerritoriesService: SalesTerritoriesService, private snackBar: MatSnackBar, private customerGroupsService: CustomerGroupsService,
                private salesRepsService: SalesRepsService) { }

    ngOnInit() {
        this.loading = true;

        this.formBasicInfo = this.salesTerritoryFormService.getBasicInfoForm();

        const salesTerritoryId = this.modalData.salesTerritory instanceof SalesTerritoryModel ? this.modalData.salesTerritory._id : this.modalData.salesTerritory;

        lastValueFrom(forkJoin([
            this.salesTerritoriesService.getSalesTerritory(salesTerritoryId, { lock: 'true' }).pipe(tap((salesTerritory: SalesTerritoryModel) => this.salesTerritory = salesTerritory)),
            of(this.countriesService.getCountries()).pipe(tap(countries => this.countries = countries)),
            this.salesRepsService.getAllSalesReps().pipe(tap(salesReps => this.salesReps = salesReps)),
            this.customerGroupsService.getCustomerGroups().pipe(tap(groups => this.customerGroups = groups))
        ])).then(() => {
            this.formBasicInfo.patchValue(this.salesTerritory);
            this.formBasicInfo.markAllAsTouched();
        }).catch((res: any) => {
            this.dialogRef.close();
            this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        }).finally(() => this.loading = false);
    }

    save() {
        if (this.formBasicInfo.invalid) { return; }

        this.loading = true;
        this.salesTerritory.hydrate(this.formBasicInfo.value);

        lastValueFrom(this.salesTerritoriesService.updateSalesTerritory(this.salesTerritory)).then(() => {
            this.dialogRef.close(this.salesTerritory);
            this.snackBar.open('Sales territory was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
        }).catch((res: any) => {
            this.errorMessage = res.error?.message || 'Sales territory could not be updated. Try again later.';
        }).finally(() => this.loading = false);
    }

    cancel(): void {
        lastValueFrom(this.salesTerritoriesService.getSalesTerritory(this.salesTerritory._id, { lock: 'false' }));
        this.dialogRef.close();
    }
}
