import { Component, Input, OnInit } from '@angular/core';
import { Validators } from '@angular/forms';
import { CustomerGroupModel } from 'src/app/modules/customers/models';
import { Country } from 'src/app/shared/interfaces';
import { SalesRepModel } from '../../models/sales-rep.model';

import { SalesTerritoryModel } from '../../models/sales-territory.model';

@Component({
  selector: 'app-sales-territory-basic-info-form',
  templateUrl: './sales-territory-basic-info-form.component.html'
})
export class SalesTerritoryBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<SalesTerritoryModel>>;
  @Input() salesReps: SalesRepModel[];
  @Input() countries: Country[];
  @Input() customerGroups: CustomerGroupModel[];

  selectedCountry: Country;

  constructor() { }

  ngOnInit() {
    this.updateStateFieldByCountry(this.formGroup.get('country').value);
    this.formGroup.get('country').valueChanges.subscribe(this.updateStateFieldByCountry.bind(this));
  }

  updateStateFieldByCountry(countryCodeIso3: string) {
    this.selectedCountry = this.countries.find(c => countryCodeIso3 === c.iso3);
    this.formGroup.get('state').updateValueAndValidity();
  }

  clearStateInput() {
    this.formGroup.get('state').setValue('');
    this.formGroup.get('state').markAsUntouched();
    this.formGroup.get('state').updateValueAndValidity();
  }

}
