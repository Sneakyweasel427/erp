import { Component, Input, OnInit } from '@angular/core';
import { GlJournalEntryModel } from '../../models/gl-journal-entry.model';
import { GlAccountModel } from '../../models/gl-account.model';
import { GlJournalFormsService } from '../gl-journal-forms.service';

@Component({
  selector: 'app-gl-journal-entry-basic-info-form',
  templateUrl: './gl-journal-entry-basic-info-form.component.html'
})
export class GlJournalEntryBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<GlJournalEntryModel>>;
  @Input() sourceDocs: any[];
  @Input() accounts: GlAccountModel[];

  constructor(private glJournalFormsService: GlJournalFormsService) { }

  ngOnInit(): void {
    this.formGroup.get('date').setValue(new Date().getTime() / 1000 );
    if (!(this.formGroup.get('details') as FormArray).controls.length) {
      this.onAddAccount();
    }
  }

  get detailsForm() {
    return this.formGroup.get('details') as FormArray;
  }

  mapDatePickerValue(timestamp: number) {
    if (!timestamp) { return; }
    return new Date(timestamp * 1000);
  }

  onDateChanged(value) {
    this.formGroup.get('date').setValue(new Date(value).getTime() / 1000);
  }

  onExpenseTypeSelected(detailForm: FormGroup) {
    const account = this.accounts.find((acct) => acct._id === detailForm.get('accnt').value);
    detailForm.get('desc').setValue(account.desc);
  }

  onAddAccount() {
    const newDetailsFormItem = this.glJournalFormsService.getDetailsForm();
    (this.formGroup.get('details') as FormArray).push(newDetailsFormItem);
  }

  onRemoveAccount(index) {
    (this.formGroup.get('details') as FormArray).removeAt(index);
  }

}
