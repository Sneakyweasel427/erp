import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';

import {Address, ClaimModel, Contact} from '../../models/claim.model';
import { ClaimResolutions, LabelValue, SettingsModel } from '../../models/settings.model';
import { ItemLocationModel } from '../../../inventory/models';
import { Country } from '../../../../shared/interfaces';

@Component({
  selector: 'app-claim-close-form',
  templateUrl: './claim-close-form.component.html'
})
export class ClaimCloseFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ClaimModel>>;
  @Input() shipTo: Address;
  @Input() billContact: Contact;
  @Input() resolutions: SettingsModel['resolutions'];
  @Input() freightCharges: LabelValue[];
  @Input() returnLocations: ItemLocationModel[];
  @Input() countries: Country[];

  resolution: ClaimResolutions;

  constructor(private changeDetectorRef: ChangeDetectorRef) { }

  ngOnInit() {
    this.resolution = this.resolutions.find((resolution: ClaimResolutions) => resolution.value === this.formGroup.get('resolution').value);
    this.formGroup.get('return_location').setValue('Main');
  }

  resolutionChanged(e) {
    this.resolution = this.resolutions.find(el => e.value === el.value);
    this.changeDetectorRef.detectChanges();
  }

  setReplaceAsShipping(checked) {
    if (checked) {
      this.setReplaceDetails();
    } else {
      this.clearReplaceDetails();
    }
    this.formGroup.get('shippReplacement').markAsUntouched();
    this.formGroup.get('replaceContact').markAsUntouched();
  }

  setReplaceDetails() {
    this.formGroup.get('shippReplacement.shipname').setValue(this.shipTo.shipname);
    this.formGroup.get('shippReplacement.address').setValue(this.shipTo.address);
    this.formGroup.get('shippReplacement.city').setValue(this.shipTo.city);
    this.formGroup.get('shippReplacement.zip').setValue(this.shipTo.zip);
    this.formGroup.get('shippReplacement.country').setValue(this.shipTo.country);
    this.formGroup.get('shippReplacement.state').setValue(this.shipTo.state.trim());
    this.formGroup.get('shippReplacement.phone').setValue(this.shipTo.phone);
    this.formGroup.get('shippReplacement.rdi').setValue(this.shipTo.rdi);
    this.formGroup.get('shippReplacement.isValid').setValue(this.shipTo.isValid);
    this.formGroup.get('shippReplacement.notes').setValue(this.shipTo.notes);

    this.formGroup.get('replaceContact.name').setValue(this.billContact.name);
    this.formGroup.get('replaceContact.phone').setValue(this.billContact.phone);
    this.formGroup.get('replaceContact.fax').setValue(this.billContact.fax);
    this.formGroup.get('replaceContact.email').setValue(this.billContact.email);
  }

  clearReplaceDetails() {
    this.formGroup.get('shippReplacement.shipname').setValue('');
    this.formGroup.get('shippReplacement.address').setValue('');
    this.formGroup.get('shippReplacement.city').setValue('');
    this.formGroup.get('shippReplacement.zip').setValue('');
    this.formGroup.get('shippReplacement.country').setValue('');
    this.formGroup.get('shippReplacement.state').setValue('');
    this.formGroup.get('shippReplacement.phone').setValue('');
    this.formGroup.get('shippReplacement.rdi').setValue('');
    this.formGroup.get('shippReplacement.isValid').setValue('');
    this.formGroup.get('shippReplacement.notes').setValue('');

    this.formGroup.get('replaceContact.name').setValue('');
    this.formGroup.get('replaceContact.phone').setValue('');
    this.formGroup.get('replaceContact.fax').setValue('');
    this.formGroup.get('replaceContact.email').setValue('');
  }

}
