import { Component, Input, OnInit } from '@angular/core';

import { ExemptionCertificateModel } from '../../models/exemption-certificate.model';
import { ReasonModel } from '../../models/reason.model';

@Component({
  selector: 'app-exemptions-reason-form',
  templateUrl: './exemptions-reason-form.component.html',
  styleUrls: ['./exemptions-reason-form.component.scss']
})
export class ExemptionsReasonFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ExemptionCertificateModel>>;
  @Input() reasons: ReasonModel[];

  constructor() { }

  ngOnInit(): void {
  }

  onReasonChange() {
    let reason;
    reason = this.reasons.find((r) => r.value === this.formGroup.get('reasoncode').value );
    this.formGroup.get('reasondesc').setValue(reason.label);
  }

}
