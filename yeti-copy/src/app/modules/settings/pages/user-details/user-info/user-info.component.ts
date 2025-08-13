import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { UserModel } from '../../../models/user.model';
import { UserDetailsService } from '../user-details.service';
import { UsersService } from '../../../services/users.service';
import { UserEditBasicInfoComponent } from './user-edit-basic-info/user-edit-basic-info.component';
import { DialogComponent } from '../../../../../shared/components/dialog/dialog.component';
import { ConfirmActionComponent } from '../../../../../shared/components/confirm-action/confirm-action.component';
import { AccountService } from '../../../../account/services/account.service';

@Component({
  selector: 'app-user-info',
  templateUrl: './user-info.component.html'
})
export class UserInfoComponent implements OnInit, OnDestroy {

  loading: boolean;
  isColVisible: boolean;

  user: UserModel;
  userDetailsSubscription: Subscription;

  constructor(private pageService: UserDetailsService, private usersService: UsersService, private snackBar: MatSnackBar,
              private dialog: MatDialog, private router: Router) { }

  ngOnInit(): void {
    this.loading = true;

    this.userDetailsSubscription = this.pageService.userDetails.subscribe((user: UserModel) => {
      if (user) {
        this.user = user;
        this.loading = false;
      }
    });
  }

  ngOnDestroy() {
    this.userDetailsSubscription.unsubscribe();
  }

  setColumnVisibility() {
    const col = document.querySelector('.last-order');
    (this.isColVisible === undefined) ? this.isColVisible = true : this.isColVisible = !this.isColVisible;
    if (this.isColVisible) {
      col.classList.remove('hidden');
      col.classList.add('visible');
    } else {
      col.classList.remove('visible');
      col.classList.add('hidden');
    }
  }

  getLastLogin(user: UserModel) {
    if (user.sessions && user.sessions.length > 0) {
      return user.sessions.sort((a, b) => a.createdAt - b.createdAt)[user.sessions.length - 1].createdAt;
    } else {
      return null;
    }
  }

  openUserEditModal() {
    const dialogRef = this.dialog.open(UserEditBasicInfoComponent, {
      disableClose: true,
      panelClass: 'dialog-size-medium',
      data: { user: this.user}
    });

    dialogRef.afterClosed().toPromise().then((user?: UserModel | undefined) => {
      if (user) { this.pageService.userDetails.next(user); }
    });
  }

  openUserChangeStatusModal() {
    this.dialog.open(DialogComponent, {
      data: {
        header: 'Change User Status',
        content: 'Are you sure you want to change this user\'s status?',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            cssClass: 'bg-primary-100'
          },
          {
            text: 'Ok',
            color: 'accent',
            handler: () => this.updateUserStatus()
          }
        ]
      }
    });
  }

  private updateUserStatus() {
    this.user.status = this.user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    return this.usersService.updateUser(this.user).toPromise()
      .then(() => this.pageService.userDetails.next(this.user))
      .catch((res:any) => this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white'] }));
  }

  openUserDeleteModal() {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      disableClose: true,
      data: {
        header: 'Delete user',
        pattern: 'delete',
        patternLabel: 'Type "delete" to delete this user'
      }
    });

    dialogRef.afterClosed().toPromise().then((confirmed: boolean) => {
      if (confirmed) {
        this.usersService.deleteUser( this.user._id ).toPromise()
          .then(() => {
            this.snackBar.open('User was deleted successfully.', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
            this.router.navigate([`users`], {});
          })
          .catch((res:any) => this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] }));
      }
    });
  }
}
