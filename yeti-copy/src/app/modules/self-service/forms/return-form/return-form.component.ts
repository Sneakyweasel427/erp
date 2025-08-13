import { Component, Input, OnInit } from '@angular/core';

import { Country } from 'src/app/shared/interfaces';
import { CountriesService } from 'src/app/shared/services';
import { SelfServiceModel } from '../../models/self-service.model';

@Component({
  selector: 'app-selfservice-return-form',
  templateUrl: './return-form.component.html'
})
export class ReturnFormComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() selfService: SelfServiceModel;

  countries: Country[];

  constructor(private countriesService: CountriesService) { }

  ngOnInit() {
    this.countries = this.countriesService.getCountries();
  }
}
