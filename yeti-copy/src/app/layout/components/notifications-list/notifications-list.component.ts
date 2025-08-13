import { Component, OnInit } from '@angular/core';

import { LayoutService } from '../../layout.service';

@Component({
  selector: 'app-notifications-list',
  templateUrl: './notifications-list.component.html',
  styleUrls: ['./notifications-list.component.scss']
})
export class NotificationsListComponent implements OnInit {

  constructor(private layoutService: LayoutService) { }

  ngOnInit(): void { }

  close() {
    this.layoutService.closeNotificationsPanel();
  }
}
