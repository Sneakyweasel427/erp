import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { UserModel } from '../../models/user.model';
import { UsersService } from '../../services/users.service';
import { UserDetailsService } from './user-details.service';
import { LayoutService } from 'src/app/layout/layout.service';

@Component({
  selector: 'app-user-details',
  templateUrl: './user-details.component.html'
})
export class UserDetailsComponent implements OnInit, OnDestroy {

  navLinks = [
    {
      label: 'Details',
      path: './info'
    },
    {
      label: 'Applications',
      path: './applications'
    }
  ];

  constructor(private route: ActivatedRoute, private router: Router, private usersService: UsersService, private pageService: UserDetailsService, private layoutService: LayoutService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'User', link: ['/settings/users'] },  { label: '...' }],
      createButton: { label: 'New User', callback: () => this.router.navigate(['/', 'settings', 'users', 'create']) },
      searchInput: {
        placeholder: 'Search for users',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'settings', 'users'], { queryParams: { search: value } }); } }).bind(this)
      }
    });

    this.usersService.getUser(this.route.snapshot.parent.params.id).toPromise().then((user: UserModel) => {
      this.pageService.userDetails.next(user);
      this.layoutService.setPageTitle([{ label: 'User', link: ['/settings/users'] },  { label: user.name }]);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) { this.router.navigate(['/404']); }
    });
  }

  ngOnDestroy() {
    this.pageService.userDetails.next(null);
  }

}
