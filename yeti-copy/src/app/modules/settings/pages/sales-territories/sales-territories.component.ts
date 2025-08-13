import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, lastValueFrom, of, tap } from 'rxjs';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { LayoutService } from 'src/app/layout/layout.service';
import { SalesTerritoriesService } from '../../services/sales-territories.service';
import { SalesTerritoryModel } from '../../models/sales-territory.model';
import { ConfirmActionComponent } from 'src/app/shared/components/confirm-action/confirm-action.component';
import { CollectionComponent } from 'src/app/shared/components/collection/collection.component';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO } from 'src/app/shared/components/collection/filters/filters.component';
import { SalesRepsService } from '../../services/sales-reps.service';
import { SalesRepModel } from '../../models/sales-rep.model';
import { CustomerGroupModel } from 'src/app/modules/customers/models';
import { CustomerGroupsService } from 'src/app/modules/customers/services';
import { CountriesService } from 'src/app/shared/services';
import { Country, CountryState } from 'src/app/shared/interfaces';

@Component({
    selector: 'app-sales-territories-page',
    templateUrl: './sales-territories.component.html',
    styleUrls: ['./sales-territories.component.scss']
})
export class SalesTerritoriesComponent implements OnInit {

    @ViewChild(CollectionComponent) listComponent: CollectionComponent<SalesTerritoryModel>;
    @ViewChild('templateGroups') templateGroups: TemplateRef<any>;
    @ViewChild('templateZipcodes') templateZipcodes: TemplateRef<any>;

    // Collection details
    collection: CollectionHandler<SalesTerritoryModel>;
    filters: CollectionFilterDetails[] = [];

    selectedTerritory: SalesTerritoryModel;
    selectedCountryCode: string;
    salesReps: SalesRepModel[];
    customerGroups: CustomerGroupModel[];
    countries: Country[];

    pageReady: boolean;
    downloading: boolean;

    constructor(private salesTerritoriesService: SalesTerritoriesService, private router: Router, private layoutService: LayoutService, private dialog: MatDialog,
                private snackBar: MatSnackBar, private salesRepsService: SalesRepsService, private customerGroupsService: CustomerGroupsService,
                private countriesService: CountriesService) { }

    ngOnInit(): void {
        this.layoutService.setPageDetails({
            createButton: { label: 'New Sales Territory', callback: () => this.router.navigate(['/', 'settings', 'sales-territories', 'create']) },
            pageTitle: 'Sales Territories'
        });

        this.collection = this.salesTerritoriesService.getCollectionHandler();

        forkJoin([
            of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
            this.salesRepsService.getAllSalesReps().pipe(tap((reps: SalesRepModel[]) => this.salesReps = reps)),
            this.customerGroupsService.getCustomerGroups().pipe(tap((groups: CustomerGroupModel[]) => this.customerGroups = groups))
        ]).subscribe(() => {
            this.filters = this.getFilters();
            this.pageReady = true;
        });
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

    openDeleteModal(salesTerritory: SalesTerritoryModel) {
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
                this.listComponent.setLoadingState(true);
                lastValueFrom(this.salesTerritoriesService.deleteSalesTerritory(salesTerritory._id)).then(() => {
                        this.listComponent.request();
                        this.snackBar.open(`The territory was deleted successfully.`, null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
                }).catch((res: any) => {
                    this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
                    this.listComponent.setLoadingState(false);
                });
            }
        });
    }

    private getFilters(): CollectionFilterDetails[] {
        return [
            {
                name: 'repcode',
                label: 'Rep. Code',
                type: FILTER_TYPE_MULTI_SELECT,
                searchEnabled: true,
                mapValues: (values: any[]) => [values.join(',')],
                queries: ['repcode in {{value}} OR subrepcode in {{value}}'],
                options: this.salesReps.map((salesRep: SalesRepModel) => ({ label: `${salesRep.firstname} ${salesRep.lastname}`, value: salesRep._id })).sort((a, b) => a.label.localeCompare(b.label))
            },
            {
                name: 'group',
                label: 'Group',
                type: FILTER_TYPE_MULTI_SELECT,
                queries: ['group in {{value}}'],
                searchEnabled: true,
                mapValues: (values: any[]) => [values.join(',')],
                options: this.customerGroups.map((customerGroup: CustomerGroupModel) => ({label: `${customerGroup.description}`, value: customerGroup._id})).sort((a, b) => a.label.localeCompare(b.label))
            },
            {
                name: 'zip',
                label: 'Zipcode',
                type: FILTER_TYPE_INPUT,
                queries: ['ziplist eq {{value}}'],
                input: { placeholder: 'Zipcode' }
            },
            {
                name: 'country',
                label: 'Country',
                type: FILTER_TYPE_RADIO,
                queries: ['country eq {{value}}'],
                searchEnabled: true,
                onApply: ((values: string[]) => this.countryFilterApplied(values[0])),
                onRemove: () => this.countryFilterRemoved(),
                options: this.countries.map((country: Country) => ({label: country.countryName, value: country.iso3}))
            },
            this.getStatesFilter()
        ].sort((a, b) => a.label.localeCompare(b.label));
    }

    private countryFilterApplied(countryCode: string) {
        this.selectedCountryCode = countryCode;
        this.filters = this.filters.map((filter: CollectionFilterDetails) => filter.name === 'state' ? this.getStatesFilter() : filter);
    }

    private countryFilterRemoved() {
        this.selectedCountryCode = '';
        this.filters = this.filters.map((filter: CollectionFilterDetails) => filter.name === 'state' ? this.getStatesFilter() : filter);
    }

    private getStatesFilter() {
        const selectedCountry = this.countries.find((country: Country) => country.iso3 === this.selectedCountryCode);

        const filter = {
            name: 'state',
            label: 'State',
            queries: ['state eq {{value}}']
        };

        if (selectedCountry && selectedCountry.states && selectedCountry.states.length) {
            return {
                ...filter,
                type: FILTER_TYPE_RADIO,
                searchEnabled: true,
                mapValues: (values: any[]) => [values.join(',')],
                options: selectedCountry.states.map((state: CountryState) => ({ label: state.name, value: state.code }))
            };
        } else {
            return {
                ...filter,
                type: FILTER_TYPE_INPUT,
                input: {
                    placeholder: 'Contains'
                }
            };
        }
    }
}
