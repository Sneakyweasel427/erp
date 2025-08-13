import { Injectable } from '@angular/core';
import {UntypedFormBuilder, Validators} from '@angular/forms';
import {SharedValidators} from '../../../shared/shared.validators';

@Injectable({
  providedIn: 'root'
})
export class GlJournalFormsService {

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {
    return this.fb.group({
      audttime: [0],
      audtuser: [''],
      credit: [0],
      date: [0, Validators.required],
      debit: [0],
      desc: ['', Validators.required],
      details: this.fb.array([], this.sharedValidators.validateJournalEntryBalance),
      jefiscper: [''],
      jefiscyr: [''],
      notes: [''],
      reference: [''],
      source: ['GL'],
      sourcedoc: ['', Validators.required],
      status: [''],
      _id: ['']
    });
  }

  extractFormControls(controls: string[]) {
    const partialForm = this.fb.group({});
    const fullForm = this.getForm();

    controls.forEach((ctrl: string) => {
      partialForm.addControl(ctrl, fullForm.get(ctrl));
    });

    return partialForm;
  }

  getBasicInfoForm() {
    return this.extractFormControls(['date', 'sourcedoc', 'desc', 'notes', 'details', 'source', 'reference']);
  }

  getDetailsForm() {
    return this.fb.group({
      accnt: ['', Validators.required],
      amount: [0, [Validators.required, Validators.min(0.01)]],
      desc: [''],
      type: ['CREDIT', Validators.required]
    });
  }
}
