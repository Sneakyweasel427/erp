import {Component, Input, OnInit, Output, EventEmitter} from '@angular/core';

import { ActivityModel } from 'src/app/modules/activities/models/activity.model';

@Component({
  selector: 'app-minimized-drafts',
  templateUrl: './minimized-drafts.component.html',
  styleUrls: ['./minimized-drafts.component.scss']
})
export class MinimizedDraftsComponent implements OnInit {

  @Input() activities: ActivityModel[];

  @Output() maximize = new EventEmitter<ActivityModel>();
  @Output() openInFull = new EventEmitter<ActivityModel>();
  @Output() removeDraft = new EventEmitter<ActivityModel>();

  constructor() { }

  ngOnInit(): void { }

}
