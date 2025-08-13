import {ChangeDetectorRef, Component, Input, OnInit} from '@angular/core';
import {InvoiceModel} from '../../models';
import {InvoicesFormsService} from '../invoices-forms.service';
import {GlAccountModel} from '../../../gl/models/gl-account.model';

@Component({
  selector: 'app-invoice-distribution-form',
  templateUrl: './invoice-distribution-form.component.html'
})
export class InvoiceDistributionFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<InvoiceModel>>;
  @Input() glAccounts: GlAccountModel[];
  constructor(private invoicesFormsService: InvoicesFormsService, private changeDetectorRef: ChangeDetectorRef) { }
  ngOnInit(): void { }
  get distributions() {
    if (this.formGroup && !(this.formGroup.get('distribution') as FormArray).controls.length) {
      this.onAddDistribution();
    }
    return this.formGroup.get('distribution') as FormArray;
  }
  onAddDistribution() {
    const distribution = this.invoicesFormsService.getNewDistributionForm();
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
