import { Component, OnInit, Input, ElementRef, AfterViewInit, Output, EventEmitter } from '@angular/core';

import { ActivityModel } from 'src/app/modules/activities/models/activity.model';
import { ActivityTopicModel } from '../../models/activity-topic.model';

@Component({
  selector: 'app-activities-accordion',
  templateUrl: './activities-accordion.component.html',
  styleUrls: ['./activities-accordion.component.scss']
})
export class ActivitiesAccordionComponent implements OnInit, AfterViewInit {

  @Input() activities: ActivityModel[];
  @Input() readonly: boolean;
  @Input() expanded: string;
  @Input() topics: ActivityTopicModel[];

  @Output() activityRemoved = new EventEmitter<ActivityModel>();
  @Output() emailReply = new EventEmitter<ActivityModel>();
  @Output() emailForward = new EventEmitter<ActivityModel>();

  expandedPanel: number;

  constructor(private elementRef: ElementRef) { }

  ngOnInit() {
    if (this.expanded) {
      this.expandedPanel = this.activities.findIndex((el: ActivityModel) => el._id === this.expanded);
    }
  }

  ngAfterViewInit() {
    if (this.expanded) {
      this.elementRef.nativeElement.ownerDocument.getElementById(this.expanded).scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  onPanelOpened(index: number) {
    this.expandedPanel = index;
  }

  onPanelClosed(index: number) {
    if (index === this.expandedPanel) { this.expandedPanel = null; }
  }

}
