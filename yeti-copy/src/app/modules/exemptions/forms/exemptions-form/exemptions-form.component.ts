import { AfterViewInit, ChangeDetectorRef, Component, Input, OnInit, ViewChild } from '@angular/core';
import { Validators } from '@angular/forms';
import { MatCheckbox } from '@angular/material/checkbox';

import { CountryState } from 'src/app/shared/interfaces';
import { ExemptionCertificateModel } from '../../models/exemption-certificate.model';
import { ExemptionFormsService } from '../forms.service';
import { AuthService } from '../../../../core/services';

@Component({
  selector: 'app-exemptions-form',
  templateUrl: './exemptions-form.component.html'
})
export class ExemptionsFormComponent implements OnInit, AfterViewInit {

  @ViewChild('doesNotExpire') doesNotExpire: MatCheckbox;

  @Input() formGroup: FormGroupTyped<Partial<ExemptionCertificateModel>>;
  @Input() states: CountryState[];
  get statesFormArray() {
    return this.formGroup.get('validfor') as FormArrayTyped<ExemptionCertificateModel['validfor'][0]>;
  }

  constructor(private formService: ExemptionFormsService, public authService: AuthService, private changeDetectorRef: ChangeDetectorRef) { }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    if (this.formGroup.get('doesNotExpire').value) {
      this.doesNotExpire.checked = true;
      this.onDoesNotExpireChecked(this.doesNotExpire.checked);
      this.changeDetectorRef.detectChanges();
    }
  }

  resetSecondaryStatesFields(index, checked?) {
    if (!checked) {
      this.statesFormArray.controls[index].get('hasSecondaryStates').setValue(false);
    }
    this.statesFormArray.controls[index].get('acceptedby').setValue([]);
  }

  setSecondaryStatesList(selectedState) {
    return this.states.filter((state: CountryState) => state.code !== selectedState);
  }

  mapDatePickerValue(timestamp: number) {
    if (!timestamp) { return; }
    return new Date(timestamp * 1000);
  }

  onDateChanged(controlName: string, value) {
    this.formGroup.get(controlName).setValue(new Date(value).getTime() / 1000);
  }

  addMoreStates() {
    const form = this.formService.getNewStateCertificateForm();
    this.statesFormArray.push(form);
  }

  removeStateAt(index: number) {
    this.statesFormArray.removeAt(index);
  }

  onDoesNotExpireChecked(checked) {
    if (checked) {
      this.formGroup.get('validto').setValue(0);
      this.formGroup.get('validto').removeValidators(Validators.required);
      this.formGroup.get('validto').updateValueAndValidity();
    } else {
      this.formGroup.get('validto').setValue(null);
      this.formGroup.get('validto').addValidators(Validators.required);
      this.formGroup.get('validto').updateValueAndValidity();
    }
  }
}
