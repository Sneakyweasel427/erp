import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { tap } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { ActivityModel } from '../../models/activity.model';
import { ActivitiesService } from '../../services/activities.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ActivityTopicModel } from '../../models/activity-topic.model';
import { ActivityCreateComponent } from '../activity-create/activity-create.component';
import { AccountService } from 'src/app/modules/account/services/account.service';

@Component({
  selector: 'app-activities',
  templateUrl: './activities.component.html',
  styleUrls: ['./activities.component.scss']
})
export class ActivitiesComponent implements OnInit {

  @Input() references: ActivityModel['references'];
  @Input() createWithRefs: ActivityModel['references'];

  get filter(): string {
    const filters = [];

    if (this.references?.length > 0) { filters.push(`references in ${ this.references.join(',') }`); }
    if (this.selectedSubtopic) { filters.push(`topic eq ${ this.selectedSubtopic }`); }
      else if (this.selectedTopic) {
        const topics = [this.selectedTopic, ...this.filterTopics(this.topics, this.selectedTopic).map(t => t._id)];
        filters.push(`topic in ${ topics.join(',') }`);
      }

    return filters.join(' AND ');
  }

  loading: boolean;
  preOpenActivity: string;

  total: number;
  pageSize = 10;
  page = 1;

  topics: ActivityTopicModel[];
  activities: ActivityModel[];
  collectionHandler: CollectionHandler<ActivityModel>;

  searchValue: string;
  selectedTopic: string;
  selectedSubtopic: string;

  constructor(private route: ActivatedRoute, private activitiesService: ActivitiesService, private snackBar: MatSnackBar, private dialog: MatDialog,
              private accountService: AccountService) { }

  ngOnInit(): void {
    this.loading = true;

    this.preOpenActivity = this.route.snapshot.fragment;

    this.fetchRequiredData().then(() => {
      this.collectionHandler = this.activitiesService.getCollectionHandler();
      this.collectionHandler.subscribe(() => {
        this.activities = this.collectionHandler.getResults();
        this.total = this.collectionHandler.getTotal();
        this.page = this.collectionHandler.getPage();
        this.pageSize = this.collectionHandler.getLimit();
        this.loading = false;
      });
      this.collectionHandler.setFilter(this.filter).setLimit(this.pageSize).request();
    });
  }

  private fetchRequiredData() {
    return forkJoin([
      this.activitiesService.getActivityTopics().pipe(tap(topics => this.topics = topics)),
    ]).toPromise()
      .catch((res:any) => {
        const snackBarRef = this.snackBar.open(res.error.message || 'There was an error. Please try again', 'Retry', { panelClass: ['bg-accent-600', 'text-white'] });
        snackBarRef.onAction().toPromise().then(() => this.fetchRequiredData());
      });
  }

  /**
   * --------------------------------- Activities Listing ---------------------------------
   */

  filterTopics(topics: ActivityTopicModel[], parent: string) {
    return topics.filter(el => el.parent.toString() === '' + parent);
  }

  onSearchChange() {
    this.loading = true;
    this.selectedTopic = null;
    this.selectedSubtopic = null;
    this.collectionHandler.setSearch(this.searchValue).setPage(1).setFilter(this.filter).request();
  }

  onPaginationChange(event: PageEvent) {
    this.loading = true;
    this.collectionHandler.setPage(event.pageIndex + 1).setLimit(event.pageSize).request();
  }

  onTopicChange() {
    this.loading = true;
    this.selectedSubtopic = undefined;
    this.collectionHandler.filter(this.filter);
  }

  onSubTopicChange() {
    this.loading = true;
    this.collectionHandler.filter(this.filter);
  }

  /**
   * --------------------------------- Activity Create ---------------------------------
   */

   showActivityCreate(newActivity?: ActivityModel) {
    const activity = (newActivity) ? newActivity : new ActivityModel();
    activity.references = this.createWithRefs ? this.createWithRefs : this.references;
    activity.topic = this.selectedSubtopic || this.selectedTopic || null;

    const dialogRef = this.dialog.open(ActivityCreateComponent, {
      data: { activity }
    });

    dialogRef.afterClosed().toPromise().then((created: ActivityModel) => {
      if (created) {
        this.collectionHandler.request();
      }
    });
  }

  openEmailReply(activity: ActivityModel) {
    const currentUser = this.accountService.getCurrentAccount();
    const signature = currentUser.signature || '';
    const originalDate = new Date();

    originalDate.setTime(activity.createdat * 1000);

    const newActivity = new ActivityModel().hydrate({
      type: 'EMAIL',
      subject: 'Re: ' + (activity.subject || ''),
      body: '<br/><br/>' + signature + `<br/><br/>On ${originalDate.toUTCString()} ${activity.from} wrote:<br/>` + activity.body,
      from: currentUser.alias[0],
      to: (activity.from !== currentUser.email) ? [activity.from] : activity.to,
      cc: [...activity.cc, ...activity.to].filter((email: string) => email !== currentUser.email),
      replyToActivityId: activity._id
    });

    this.showActivityCreate(newActivity);
  }

  openEmailForward(activity: ActivityModel) {
    const currentUser = this.accountService.getCurrentAccount();
    const signature = currentUser.signature || '';
    const fwMessage = activity.body ? activity.body : '';
    const originalDate = new Date();

    originalDate.setTime(activity.createdat * 1000);

    let fwHeaders = '';
    switch (activity.type) {
      case 'EMAIL':
        fwHeaders = `From: ${activity.from}<br/>Date: ${originalDate.toUTCString()}<br/>Subject: ${activity.subject}<br/>To: ${activity.to.join(', ')}<br/>`;
        break;
      case 'NOTE':
      case 'DOCUMENT':
        fwHeaders = `Date: ${originalDate.toUTCString()}<br/>Subject: ${activity.subject}<br/>`;
        break;
    }

    const newActivity = new ActivityModel().hydrate({
      type: 'EMAIL',
      subject: 'Fw: ' + (activity.subject || ''),
      body: `<br/><br/>${signature}<br/><br/>---------- Forwarded message ---------<br/>${fwHeaders}<br/>${fwMessage}`,
      from: currentUser.alias[0],
      documents: activity.documents,
      replyToActivityId: activity._id
    });

    this.showActivityCreate(newActivity);
  }

  updateActivitiesList() {
    this.collectionHandler.request();
  }
}
