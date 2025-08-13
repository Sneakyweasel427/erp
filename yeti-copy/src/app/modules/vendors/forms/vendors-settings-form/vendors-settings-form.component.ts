import { Component, Input, OnInit } from '@angular/core';

import { VendorModel } from '../../models';
import { PaymentTermModel } from '../../../customers/models';
import { GlProcessingModel } from '../../../gl/models/gl-processing.model';
import { GlAccountModel } from '../../../gl/models/gl-account.model';
import {BankModel} from '../../../banking/models/bank.model';

@Component({
  selector: 'app-vendors-settings-form',
  templateUrl: './vendors-settings-form.component.html'
})
export class VendorsSettingsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<VendorModel>>;
  @Input() paymentTerms: PaymentTermModel[];
  @Input() glProcessingOptions: GlProcessingModel[];
  @Input() glAccounts: GlAccountModel[];
  @Input() banks: BankModel[];

  taxReportingTypes = ['NONE', '1099', 'CPRS'];
  idTypes = ['NA', 'SSN', 'EIN', 'GST', 'BN', 'SIN'];

  constructor() { }

  ngOnInit() {}

  updateGlDesc(event) {
    const account = this.glAccounts.find((glAccount: GlAccountModel) => glAccount._id === event.value);
    this.formGroup.get('glprocessing.gldesc').setValue(account.desc);
  }
}
