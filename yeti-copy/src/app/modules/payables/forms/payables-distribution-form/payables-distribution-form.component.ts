import {ChangeDetectorRef, Component, Input, OnInit} from '@angular/core';
import {BillModel} from '../../models/bill.model';
import {CreditApModel} from '../../models/creditsap.model';
import {UntypedFormArray} from '@angular/forms';
import {BillsFormsService} from '../bills-forms.service';
import {GlAccountModel} from '../../../gl/models/gl-account.model';

@Component({
  selector: 'app-payables-distribution-form',
  templateUrl: './payables-distribution-form.component.html'
})
export class PayablesDistributionFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<BillModel | CreditApModel>>;
  @Input() glAccounts: GlAccountModel[];

  constructor(private billsFormsService: BillsFormsService, private changeDetectorRef: ChangeDetectorRef) { }

  ngOnInit(): void {
  }

  get distributions() {
    return this.formGroup.get('distribution') as UntypedFormArray;
  }

  onAddDistribution() {
    const distribution = this.billsFormsService.getNewDistributionForm();
    (this.formGroup.get('distribution') as UntypedFormArray).push(distribution);
    this.changeDetectorRef.detectChanges();
  }

  onRemoveDistribution(index: number) {
    (this.formGroup.get('distribution') as UntypedFormArray).removeAt(index);
  }

}
