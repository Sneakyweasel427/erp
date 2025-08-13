// tslint:disable: no-input-rename
// tslint:disable: no-output-rename

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { Validators } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { DocumentFileInfo } from 'src/app/modules/documents/models/document.model';
import { DocumentsService } from 'src/app/modules/documents/services/documents.service';
import { CollectionComponent, CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { CollectionFilterDetails, FILTER_TYPE_RADIO } from 'src/app/shared/components/collection/filters/filters.component';
import { CollectionTabDetails } from 'src/app/shared/components/collection/tabs/tabs.component';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { Country, CountryState } from 'src/app/shared/interfaces';
import { CountriesService } from 'src/app/shared/services';
import { ExemptionCertificateModel } from '../../models/exemption-certificate.model';
import { ExemptionCertificatesService } from '../../services/exemption-certificates.service';
import { ExemptionDetailsComponent } from '../exemption-details/exemption-details.component';
import { ExemptionEditComponent } from '../exemption-edit/exemption-edit.component';

@Component({
  selector: 'app-exemptions-collection',
  templateUrl: './exemptions-collection.component.html',
  styleUrls: ['./exemptions-collection.component.scss']
})
export class ExemptionsCollectionComponent implements OnInit, OnDestroy {

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() hideSearch: boolean;
  @Input() showCreate: boolean;
  @Input() createParams: { custno?: string };

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  @ViewChild(CollectionComponent) collectionComponent: CollectionComponent<ExemptionCertificateModel>;

  // Collection details
  collection: CollectionHandler<ExemptionCertificateModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];

  // Dependencies
  countries: Country[];

  now = Math.round(new Date().getTime() / 1000);
  currentFilter: string;
  currentSearch: string;
  isReady: boolean;
  tableColumns: string[] = ['status', 'validfrom', 'reason', 'customer', 'states', 'attachments', 'verifiedby', 'enteredby', '_actions'];

  private tabCountersChanged: boolean;
  private dialogRef: MatDialogRef<any>;

  constructor(private exemptionsService: ExemptionCertificatesService, private dialog: MatDialog, private countriesService: CountriesService,
              private documentsService: DocumentsService, private router: Router, private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.collection = this.exemptionsService.getCollectionHandler();

    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.isReady = true;
    });
  }

  ngOnDestroy() {
    if (this.dialogRef) {
      this.dialogRef.close();
    }
    if (this.searchControl) {
      this.searchControl.setSearch(null);
    }
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.exemptionsService.getStats().pipe(tap(stats => this.tabs = stats))
    ];
    return forkJoin(listOfDependencies);
  }

  onRequest() {
    this.requestEvent.emit();
  }

  onResponse() {
    this.responseEvent.emit();
  }

  onErrors(error) {
    this.errorsEvent.emit();
  }

  openFile(file) {
    this.documentsService.getDocumentInfo(file.id).toPromise().then((docInfo: DocumentFileInfo) => {
      window.open(docInfo.url, '_blank');
    });
  }

  showExemptionDetails(exemption: ExemptionCertificateModel) {
    this.dialogRef = this.dialog.open(ExemptionDetailsComponent, {
      disableClose: true,
      autoFocus: false,
      width: '700px',
      data: { exemption }
    });

    this.dialogRef.afterClosed().toPromise().then(data => {
      if (JSON.stringify(exemption) !== JSON.stringify(data)) {
        this.tabCountersChanged = true;
        this.collectionComponent.request();
      }
    });
  }

  showExemptionEdit(exemption: ExemptionCertificateModel) {
    this.dialogRef = this.dialog.open(ExemptionEditComponent, {
      disableClose: true,
      data: { exemption }
    });

    this.dialogRef.afterClosed().subscribe((changedExemption?: ExemptionCertificateModel | undefined) => {
      if (changedExemption) {
        this.tabCountersChanged = true;
        this.collectionComponent.request();
      }
    });
  }

  showDeleteConfirmation(exemption: ExemptionCertificateModel) {
    this.dialogRef = this.dialog.open(DialogComponent, {
      disableClose: true,
      autoFocus: false,
      data: {
        header: 'Delete Exemption Certificate',
        content: 'Type "delete" to delete this exemption certificate',
        inputs: [{
          name: 'action',
          type: 'text',
          placeholder: 'Type \'delete\' here',
          validators: [Validators.required, Validators.pattern(/^delete$/i)]
        }],
        buttons: [
          { text: 'Cancel', role: 'cancel', cssClass: 'bg-primary-100' },
          { text: 'Delete', role: 'submit', color: 'accent' }
        ]
      }
    });

    this.dialogRef.afterClosed().toPromise().then(data => {
      if (data) {
        this.collectionComponent.setLoadingState(true);
        this.exemptionsService.delete(exemption).toPromise().then(() => {
          this.tabCountersChanged = true;
          this.collectionComponent.request();
        });
      }
    });
  }

  addExtraFilter() {
    let currentFilter = this.collection.getFilter();
    currentFilter = this.appendExtraFilter(currentFilter);
    this.collection.setFilter(currentFilter);
  }

  private getFilters(): CollectionFilterDetails[] {
    const countryUSA = this.countries.find((country: Country) => country.iso3 === 'USA');

    return [{
      name: 'state',
      label: 'State',
      queries: ['validfor.state eq {{value}}'],
      type: FILTER_TYPE_RADIO,
      searchEnabled: true,
      mapValues: (values: any[]) => [values.join(',')],
      options: countryUSA.states.map((state: CountryState) => ({label: state.name, value: state.code}))
    }, {
      name: 'validity',
      label: 'Validity',
      queries: ['{{value}}'],
      type: FILTER_TYPE_RADIO,
      mapValues: (values: any[]) => values.map(val => {
        if (val === 'valid') { return `validfrom lt ${this.now} and validto gt ${this.now}`; }
        if (val === 'expired') { return `validfrom gt ${this.now} or validto lt ${this.now}`; }
      }),
      options: [
        { label: 'Valid', value: 'valid' },
        { label: 'Expired', value: 'expired' }]
    }];
  }

  private appendExtraFilter(filter: string | null) {
    if (!this.extraFilter) { return filter; }

    if (filter) {
      return filter += ' and ' + this.extraFilter;
    } else {
      return this.extraFilter;
    }
  }

  updateTabs(filter: string, search: string) {
    if (this.currentFilter !== filter || this.currentSearch !== search || this.tabCountersChanged) {
      this.exemptionsService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
        this.tabs =  stats;

        if (search) {
          const firstTab = this.tabs.find(tab => tab.count > 0);
          if (firstTab && firstTab !== this.tabs[0]) {
            this.router.navigate(['.'], { queryParams: { f__tab: firstTab.name }, queryParamsHandling: 'merge', relativeTo: this.route } );
          }
        }
      });

      this.currentFilter = filter;
      this.currentSearch = search;
      this.tabCountersChanged = false;
    }
  }
}
