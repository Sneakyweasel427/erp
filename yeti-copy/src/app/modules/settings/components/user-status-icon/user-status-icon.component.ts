import { Component, Input, OnInit } from '@angular/core';

import { UserModel } from '../../models';
import { UsersService } from '../../services';

@Component({
  selector: 'app-user-status-icon',
  templateUrl: './user-status-icon.component.html'
})
export class UserStatusIconComponent implements OnInit {

  @Input() user: UserModel;

  statuses: Observable<any>;

  constructor(private usersService: UsersService) { }

  ngOnInit(): void {
    this.statuses = this.usersService.getStatuses();
  }

}
