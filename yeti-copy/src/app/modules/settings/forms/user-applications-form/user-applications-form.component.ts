import { Component, Input, OnInit } from '@angular/core';

import { UserModel } from '../../models/user.model';
import { ApplicationModel } from '../../models/application.model';
import { UserFormsService } from '../user-forms.service';

@Component({
  selector: 'app-user-applications-form',
  templateUrl: './user-applications-form.component.html',
})
export class UserApplicationsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<UserModel>>;
  @Input() applications: ApplicationModel[];
  @Input() hasError: boolean;

  constructor(private userFormsService: UserFormsService) { }

  ngOnInit() { }

  applicationsChanged(application, checked) {
    if (checked) {
      const newApp = this.userFormsService.addApplicationForm();
      newApp.get('id').setValue(application);
      (this.formGroup.get('applications') as FormArray).push(newApp);
    } else {
      (this.formGroup.get('applications') as FormArray).removeAt(this.formGroup.get('applications').value.findIndex((app) => app.id === application));
    }

    this.checkForErrors();
  }

  checkForErrors() {
    this.hasError = this.formGroup.controls.applications.value.length < 1;
  }

}
