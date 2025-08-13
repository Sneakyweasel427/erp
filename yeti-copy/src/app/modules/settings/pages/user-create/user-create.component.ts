import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { merge, Subscription, forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { UserModel } from '../../models/user.model';
import { LayoutService } from '../../../../layout/layout.service';
import { UserFormsService } from '../../forms/user-forms.service';
import { UsersService } from '../../services/users.service';
import { SettingsModel } from '../../models/settings.model';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { SaleRepModel } from '../../../customers/models';
import { RolesService } from '../../services/roles.service';
import { SalesRepsService } from '../../../customers/services';
import { RoleModel } from '../../models/role.model';
import { ApplicationsService } from '../../services/applications.service';
import { ApplicationModel } from '../../models/application.model';

@Component({
  selector: 'app-user-create',
  templateUrl: './user-create.component.html'
})
export class UserCreateComponent implements OnInit, OnDestroy {

  loading: boolean;
  saving: boolean;
  settings: SettingsModel;
  roles: RoleModel[];
  applications: ApplicationModel[];
  salesReps: SaleRepModel[];

  formBasicInfo: FormGroupTyped<Partial<UserModel>>;
  formApplications: FormGroupTyped<Partial<UserModel>>;
  formRoles: FormGroupTyped<Partial<UserModel>>;
  formsChanged: boolean;
  formChangesSub: Subscription;

  showFormApplicationsError: boolean;
  showFormRolesError: boolean;

  constructor(private layoutService: LayoutService, private userFormsService: UserFormsService, private usersService: UsersService,
              private rolesService: RolesService, private applicationsService: ApplicationsService, private salesRepsService: SalesRepsService,
              private dialog: MatDialog, private router: Router, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'New User'
    });

    this.fetchFormsRequiredData();

    this.formBasicInfo = this.userFormsService.getBasicInfoForm();
    this.formApplications = this.userFormsService.getApplicationsForm();
    this.formRoles = this.userFormsService.getRolesForm();

    this.formBasicInfo.addControl('credentials', this.userFormsService.getForm().controls.credentials);

    this.formChangesSub = merge(
      this.formBasicInfo.valueChanges,
      this.formApplications.valueChanges,
      this.formRoles.valueChanges
    ).subscribe(() => {
      this.formsChanged = true;
    });
  }

  ngOnDestroy() {
    this.formChangesSub.unsubscribe();
  }

  fetchFormsRequiredData() {
    this.loading = true;

    forkJoin([
      this.usersService.getUserSettings().pipe((tap((settings) => this.settings = settings))),
      this.rolesService.getRoles().pipe((tap((roles) => this.roles = roles))),
      this.applicationsService.getApplications().pipe((tap((applications) => this.applications = applications))),
      this.salesRepsService.getSalesReps().pipe((tap((reps) => this.salesReps = reps)))
    ]).toPromise()
      .then(() => this.loading = false)
      .catch((res: any) => {
        const snackBarRef = this.snackBar.open(res.error.message || 'There was an error', 'Retry', { panelClass: ['bg-accent-600', 'text-white'] });
        snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
      });
  }

  cancelUserCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
        panelClass: 'dialog-size-auto',
        data: {
          content: '<span class="fs-18">Are you sure you want to cancel?</span>',
          panelClass: 'dialog-size-small',
          buttons: [
            { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
            { text: 'Yes', color: 'accent', handler: () => { this.router.navigate(['users']); }}
          ]
        }
      });
    } else {
      this.router.navigate(['users']);
    }
  }

  handleSave() {
    this.showFormRolesError = this.formRoles.controls.roles.value.length < 1;
    if (this.showFormRolesError) { return; }

    this.saving = true;

    const user = new UserModel()
      .hydrate(this.formBasicInfo.value)
      .hydrate(this.formApplications.value)
      .hydrate(this.formRoles.value);

    this.usersService.createUser(user).toPromise().then((newUser: UserModel) => {
      setTimeout(() => {
        this.router.navigate([`settings/users/${newUser._id}`], {});
      });
    }).catch((res: any) => {
      this.snackBar.open(res.error.message || 'User could not be created. Please try again later!', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.saving = false);
  }
}
