import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

import { UserModel } from '../../../models/user.model';
import { UserDetailsService } from '../user-details.service';
import { ApplicationsService } from '../../../services/applications.service';
import { UsersService } from '../../../services/users.service';
import { DialogComponent } from '../../../../../shared/components/dialog/dialog.component';
import { ApplicationModel } from '../../../models';

@Component({
  selector: 'app-user-applications',
  templateUrl: './user-applications.component.html',
  styleUrls: ['./user-applications.component.scss']
})
export class UserApplicationsComponent implements OnInit, OnDestroy {

  loading: boolean;

  user: UserModel;
  applications: ApplicationModel[] = [];
  typeFilters: { label: string, value: string }[] = [
    { label: 'All apps', value: 'all' },
    { label: 'Allowed Apps', value: 'include' },
    { label: 'Unassigned apps', value: 'exclude' }
  ];

  userDetailsSubscription: Subscription;

  constructor(private pageService: UserDetailsService, private applicationsService: ApplicationsService, private usersService: UsersService,
              private dialog: MatDialog, private snackBar: MatSnackBar) { }

  ngOnInit(): void {
    this.loading = true;

    this.userDetailsSubscription = this.pageService.userDetails.subscribe((user: UserModel) => {
      if (user) { this.user = user; }
    });

    forkJoin([
      this.applicationsService.getApplications().pipe(tap(applications => this.applications = applications))
    ]).toPromise().catch(e => {
      this.snackBar.open( 'There was an error loading applications. Please try again later.', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  ngOnDestroy() {
    this.userDetailsSubscription.unsubscribe();
  }

  filterUserApp(application: ApplicationModel, method: 'include' | 'exclude' | string) {
    const found = this.user.applications.find(el => el.id === application._id);

    switch (method) {
      case 'include': return !!found; break;
      case 'exclude': return !found; break;
      default: return true;
    }
  }

  applyFilters(application: ApplicationModel, searchKey: string, filterType: 'include' | 'exclude' | 'all') {
    let response = true;

    if (filterType) {
      response = response && this.filterUserApp(application, filterType);
    }

    if (searchKey) {
      response = response && (application.name.toLowerCase().includes(searchKey.toLowerCase()) ||
                              application.status.toLowerCase().includes(searchKey.toLowerCase()));
    }

    return response;
  }

  // getLastLogin(user: UserModel) {
  //   if (user.sessions && user.sessions.length > 0) {
  //     return user.sessions.sort((a, b) => a.createdAt - b.createdAt)[user.sessions.length - 1].createdAt * 1000;
  //   } else {
  //     return null;
  //   }
  // }

  addOrRemoveAppFromUser(application: ApplicationModel) {
    const currentlyAllowed = this.filterUserApp(application, 'include');

    this.dialog.open(DialogComponent, {
      data: {
        header: currentlyAllowed ? `Remove access from ${application.name}` : `Allow access to ${application.name}`,
        content: `Are you sure you want to ${currentlyAllowed ? 'remove' : 'add'} access to this application?`,
        buttons: [
          { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
          { text: 'Yes', color: 'accent', handler: () => { this.updateUserAppPermission(application); } }
        ]
      }
    });
  }

  updateUserAppPermission(application: ApplicationModel) {
    const userApp: UserModel['applications'][0] = { id: application._id };
    const userAppIndex = this.user.applications.findIndex(el => el.id === userApp.id);

    if (userAppIndex > -1) {
      this.user.applications.splice(userAppIndex, 1);
    } else {
      this.user.applications.push(userApp);
    }

    this.usersService.updateUser(this.user).toPromise().then((user) => {
      this.pageService.userDetails.next(user);
    }).catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    });
  }
}
