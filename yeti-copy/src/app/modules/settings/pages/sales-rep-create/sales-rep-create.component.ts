import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { merge, Subscription, forkJoin, of, lastValueFrom } from 'rxjs';
import { tap } from 'rxjs/operators';

import { LayoutService } from '../../../../layout/layout.service';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { Country } from 'src/app/shared/interfaces';
import { SalesRepModel } from '../../models/sales-rep.model';
import { CountriesService } from 'src/app/shared/services';
import { SalesRepsService } from '../../services/sales-reps.service';
import { SalesRepFormsService } from '../../forms/sales-rep-forms.service';
import { CommissionPlanModel } from 'src/app/modules/sales/models/commission-plan.model';
import { CommissionPlansService } from 'src/app/modules/sales/services/commission-plans.service';

@Component({
    selector: 'app-sales-rep-create',
    templateUrl: './sales-rep-create.component.html'
})
export class SalesRepCreateComponent implements OnInit, OnDestroy {

    loading: boolean;
    saving: boolean;

    // Dependencies
    countries: Country[];
    salesReps: SalesRepModel[];
    commissionPlans: CommissionPlanModel[];

    formBasicInfo: FormGroupTyped<Partial<SalesRepModel>>;
    formSettings: FormGroupTyped<Partial<SalesRepModel>>;
    formsChanged: boolean;
    formChangesSub: Subscription;

    constructor(private layoutService: LayoutService, private salesRepFormsService: SalesRepFormsService, private salesRepsService: SalesRepsService,
                private countriesService: CountriesService, private dialog: MatDialog, private router: Router, private snackBar: MatSnackBar,
                private commissionPlansService: CommissionPlansService) { }

    ngOnInit() {
        this.layoutService.setPageDetails({
            pageTitle: 'New Sales Rep'
        });

        this.formBasicInfo = this.salesRepFormsService.getBasicInfoForm();
        this.formSettings = this.salesRepFormsService.getSettingsForm();

        this.fetchFormsRequiredData();

        this.formChangesSub = merge(this.formBasicInfo.valueChanges, this.formSettings.valueChanges).subscribe(() => {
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
            this.commissionPlansService.getCommissionPlans().pipe(tap(commissionPlans => this.commissionPlans = commissionPlans))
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
                        { text: 'Yes', color: 'accent', handler: () => { this.router.navigate(['sales-reps']); } }
                    ]
                }
            });
        } else {
            this.router.navigate(['sales-reps']);
        }
    }

    handleSave() {
        if (this.formSettings.invalid) {
            this.formSettings.markAllAsTouched();
            return;
        }

        this.saving = true;

        const salesRep = new SalesRepModel()
            .hydrate(this.formBasicInfo.value)
            .hydrate(this.formSettings.value);

        lastValueFrom(this.salesRepsService.createSalesRep(salesRep)).then((newSalesRep: SalesRepModel) => {
            setTimeout(() => {
                this.router.navigate([`settings/sales-reps/${newSalesRep._id}`], {});
            });
        }).catch((res: any) => {
            this.snackBar.open(res.error.message || 'Sales rep could not be created. Please try again later!', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        }).finally(() => this.saving = false);
    }
}
