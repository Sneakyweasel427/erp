import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';
import { forkJoin, lastValueFrom, of } from 'rxjs';

import { Country } from 'src/app/shared/interfaces';
import { CountriesService } from 'src/app/shared/services';
import { SalesRepModel } from 'src/app/modules/settings/models/sales-rep.model';
import { SalesRepsService } from 'src/app/modules/settings/services/sales-reps.service';
import { SalesRepFormsService } from 'src/app/modules/settings/forms/sales-rep-forms.service';
import { CommissionPlanModel } from 'src/app/modules/sales/models/commission-plan.model';
import { CommissionPlansService } from 'src/app/modules/sales/services/commission-plans.service';

interface ModalData {
    salesRep: SalesRepModel | string;
}

@Component({
    selector: 'app-sales-rep-edit-basic-info',
    templateUrl: './edit-basic-info.component.html'
})
export class SalesRepEditBasicInfoComponent implements OnInit {

    loading: boolean;
    errorMessage: string;

    // Dependencies
    countries: Country[];
    salesReps: SalesRepModel[];
    commissionPlans: CommissionPlanModel[];

    salesRep: SalesRepModel;
    formBasicInfo: FormGroupTyped<Partial<SalesRepModel>>;
    formSettings: FormGroupTyped<Partial<SalesRepModel>>;

    constructor(private dialogRef: MatDialogRef<SalesRepEditBasicInfoComponent>, private salesRepFormService: SalesRepFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
                private countriesService: CountriesService, private snackBar: MatSnackBar, private salesRepsService: SalesRepsService, private commissionPlansService: CommissionPlansService) { }

    ngOnInit() {
        this.loading = true;

        this.formBasicInfo = this.salesRepFormService.getBasicInfoForm();
        this.formSettings = this.salesRepFormService.getSettingsForm();

        const salesRepId = this.modalData.salesRep instanceof SalesRepModel ? this.modalData.salesRep._id : this.modalData.salesRep;

        lastValueFrom(forkJoin([
            this.salesRepsService.getSalesRep(salesRepId, { lock: 'true' }).pipe(tap((salesRep: SalesRepModel) => this.salesRep = salesRep)),
            of(this.countriesService.getCountries()).pipe(tap(countries => this.countries = countries)),
            this.salesRepsService.getAllSalesReps().pipe(tap(salesReps => this.salesReps = salesReps)),
            this.commissionPlansService.getCommissionPlans().pipe(tap(commissionPlans => this.commissionPlans = commissionPlans))
        ])).then(() => {
            this.formBasicInfo.patchValue(this.salesRep);
            this.formBasicInfo.markAllAsTouched();
            this.formSettings.patchValue(this.salesRep);
            this.formSettings.markAllAsTouched();
        }).catch((res: any) => {
            this.dialogRef.close();
            this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        }).finally(() => this.loading = false);
    }

    save() {
        if (this.formBasicInfo.invalid || this.formSettings.invalid) { return; }

        this.loading = true;
        this.salesRep
            .hydrate(this.formBasicInfo.value)
            .hydrate(this.formSettings.value);

        lastValueFrom(this.salesRepsService.updateSalesRep(this.salesRep)).then(() => {
            this.dialogRef.close(this.salesRep);
            this.snackBar.open('Sales rep was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
        }).catch((res: any) => {
            this.errorMessage = res.error?.message || 'Sales rep could not be updated. Try again later.';
        }).finally(() => this.loading = false);
    }

    cancel(): void {
        lastValueFrom(this.salesRepsService.getSalesRep(this.salesRep._id, { lock: 'false' }));
        this.dialogRef.close();
    }
}
