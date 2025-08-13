import { Component, Input, OnInit } from '@angular/core';

import { RoleModel } from '../../models/role.model';
import { UserModel } from '../../models/user.model';

@Component({
  selector: 'app-user-roles-form',
  templateUrl: './user-roles-form.component.html',
})
export class UserRolesFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<UserModel>>;
  @Input() roles: RoleModel[];
  @Input() hasError: boolean;

  constructor() { }

  ngOnInit(): void { }

  rolesChanged(role, checked) {
    const currentValue = this.formGroup.get('roles').value as string[];
    if (checked) {
      currentValue.push(role);
    } else {
      currentValue.splice(currentValue.indexOf(role), 1);
    }
    this.formGroup.get('roles').setValue(currentValue);
    this.checkForErrors();
  }

  checkForErrors() {
    this.hasError = this.formGroup.controls.roles.value.length < 1;
  }

}
