import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { SharedValidators } from 'src/app/shared/shared.validators';

import { ProjectModel, ParticipantModel } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ProjectFormsService {

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {
    return this.fb.group({
      name: ['', Validators.required],
      description: this.fb.group({
        installdate: [null],
        repservicing: [false],
        projecttype: this.fb.group({
          description: [''],
          type: ['']
        }),
        usage: ['']
      }),
      participants: this.fb.array([]) as FormArrayTyped<Partial<ParticipantModel>>,
      audttime: [0],
      audtuser: [''],
      createdon: [0],
    }) as FormGroupTyped<Partial<ProjectModel>>;
  }

  extractFormControls(controls: string[]) {
    const partialForm = this.fb.group({});
    const fullForm = this.getForm();

    controls.forEach((ctrl) => partialForm.addControl(ctrl, fullForm.get(ctrl)));

    return partialForm;
  }

  getProjectBasicInfoForm(): FormGroupTyped<Partial<ProjectModel>> {
    return this.extractFormControls(['name', 'description']);
  }

  getProjectParticipantsForm(): FormGroupTyped<Partial<ProjectModel>> {
    return this.extractFormControls(['participants']);
  }

  getNewParticipantForm(): FormGroupTyped<Partial<ParticipantModel>> {
    return this.fb.group({
      type: ['', Validators.required],
      custno: [''],
      custname: ['', Validators.required],
      salereps: [''],
      contact: this.fb.group({
        name: [''],
        email: ['', Validators.email],
        phone: ['', this.sharedValidators.phoneNumber()]
      })
    });
  }
}
