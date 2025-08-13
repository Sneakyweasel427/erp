import { Component, Inject, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { UserModel } from '../../../../models/user.model';
import { SaleRepModel } from '../../../../../customers/models';
import { SettingsModel } from '../../../../models/settings.model';
import { SalesRepsService } from '../../../../../customers/services';
import { UsersService } from '../../../../services/users.service';
import { UserFormsService } from '../../../../forms/user-forms.service';
import { RolesService } from '../../../../services/roles.service';
import { RoleModel } from '../../../../models/role.model';

interface ModalData {
  user: UserModel | string;
}

@Component({
  selector: 'app-user-edit-basic-info',
  templateUrl: './user-edit-basic-info.component.html',
  styleUrls: ['./user-edit-basic-info.component.scss']
})
export class UserEditBasicInfoComponent implements OnInit {

  loading: boolean;
  errorMessage: string;

  user: UserModel;
  saleReps: SaleRepModel[];
  settings: SettingsModel;
  roles: RoleModel[];

  formBasicInfo: FormGroupTyped<Partial<UserModel>>;
  formRoles: FormGroupTyped<Partial<UserModel>>;

  constructor(
    public dialogRef: MatDialogRef<UserEditBasicInfoComponent>,
    @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
    public dialog: MatDialog,
    private userFormService: UserFormsService,
    private salesRepsService: SalesRepsService,
    private usersService: UsersService,
    private rolesService: RolesService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit() {
    this.loading = true;

    this.formBasicInfo = this.userFormService.getBasicInfoForm();
    this.formRoles = this.userFormService.getRolesForm();

    const userId = this.modalData.user instanceof UserModel ? this.modalData.user._id : this.modalData.user;

    forkJoin([
      this.usersService.getUser(userId, { lock: 'true' }).pipe(tap((user: UserModel) => this.user = user)),
      this.salesRepsService.getSalesReps().pipe(tap((saleReps: SaleRepModel[]) => this.saleReps = saleReps)),
      this.usersService.getUserSettings().pipe(tap((settings: SettingsModel) => this.settings = settings)),
      this.rolesService.getRoles().pipe(tap((roles: RoleModel[]) => this.roles = roles))
    ]).toPromise().then(() => {
      this.formBasicInfo.patchValue(this.user);
      this.formRoles.patchValue(this.user);
      this.formBasicInfo.markAllAsTouched();
    }).catch((res:any) => {
      this.dialogRef.close();
      this.snackBar.open( res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.formBasicInfo.invalid || this.formRoles.invalid) { return; }

    this.loading = true;

    this.user.hydrate(this.formBasicInfo.value);
    this.user.hydrate(this.formRoles.value);

    this.usersService.updateUser(this.user).toPromise().then(() => {
      this.dialogRef.close(this.user);
      this.snackBar.open( 'User was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res:any) => {
      this.errorMessage = res.error?.message || 'User could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.usersService.getUser(this.user._id, { lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

}
