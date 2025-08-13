import {ChangeDetectorRef, Component, Input, OnInit} from '@angular/core';
import {CreditModel} from '../../models';
import {CreditsFormsService} from '../credits-forms.service';
import {GlAccountModel} from '../../../gl/models/gl-account.model';

@Component({
  selector: 'app-credit-distribution-form',
  templateUrl: './credit-distribution-form.component.html',
  styleUrls: ['./credit-distribution-form.component.scss']
})
export class CreditDistributionFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<CreditModel>>;
  @Input() glAccounts: GlAccountModel[];

  get distributions() {
    return this.formGroup.get('distribution') as FormArray;
  }

  constructor(private creditsFormsService: CreditsFormsService, private changeDetectorRef: ChangeDetectorRef) {}

  ngOnInit(): void {
    if ((this.formGroup.get('distribution') as FormArray).length === 0) {
      this.onAddDistribution();
    }
  }

  onAddDistribution() {
    const distribution = this.creditsFormsService.getNewDistributionForm();
    (this.formGroup.get('distribution') as FormArray).push(distribution);
    this.changeDetectorRef.detectChanges();
  }

  onRemoveDistribution(index: number) {
    (this.formGroup.get('distribution') as FormArray).removeAt(index);
  }
  
  calculateTotal() {
    let distributionAmount = 0;
    (this.formGroup.get('distribution') as FormArray).controls.forEach((ctrl) => {
      distributionAmount += ctrl.get('amount').value;
    });
    let discAmt = 0;
    if (this.formGroup.get('discper').value > 0) {
      discAmt = (distributionAmount * this.formGroup.get('discper').value) / 100;
    }
    return distributionAmount - discAmt;
  }
}
