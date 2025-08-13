import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { AccountService } from 'src/app/modules/account/services/account.service';

import { DocumentsListComponent } from 'src/app/modules/documents/components/documents-list/documents-list.component';
import { DocumentFileInfo } from 'src/app/modules/documents/models/document.model';
import { DocumentsService } from 'src/app/modules/documents/services/documents.service';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { ActivityTopicModel } from '../../models/activity-topic.model';
import { ActivityModel } from '../../models/activity.model';
import { ActivitiesService } from '../../services/activities.service';
import { ActivityCreateComponent } from '../activity-create/activity-create.component';

@Component({
  selector: 'app-activity-panel',
  templateUrl: './activity-panel.component.html',
  styleUrls: ['./activity-panel.component.scss']
})
export class ActivityPanelComponent implements OnInit {

  @Input() activity: ActivityModel;
  @Input() readonly: boolean;
  @Input() expanded: boolean;
  @Input() topics: ActivityTopicModel[];

  @Output() closed = new EventEmitter<void>();
  @Output() opened = new EventEmitter<void>();

  @Output() activityRemoved = new EventEmitter<ActivityModel>();
  @Output() emailReply = new EventEmitter<ActivityModel>();
  @Output() emailForward = new EventEmitter<ActivityModel>();

  @ViewChild('templateSpamReport') templateSpamReport: TemplateRef<any>;

  activities: ActivityModel[];
  collectionHandler: CollectionHandler<ActivityModel>;
  formSpamReport: FormGroup;

  constructor(private dialog: MatDialog, private activitiesService: ActivitiesService, private documentsService: DocumentsService, private fb: UntypedFormBuilder, 
              private accountService: AccountService, private snackBar: MatSnackBar) { }

  ngOnInit(): void {
    this.opened.subscribe(_ => !this.activity.seen ? this.markAsSeen() : null);
  }

  mapTopicDescription(topicId: string, topics: ActivityTopicModel[]) {
    const found = topics.find(el => el._id.toString() === topicId);
    return found ? found.description : 'N/A';
  }

  checkUserPermissions() {
    const currentUser = this.accountService.getCurrentAccount();
    return this.activity.owner === currentUser._id;
  }

  openSpamReport() {
    this.dialog.open(DialogComponent, {
      data: {
        header: 'Spam Report',
        content: this.activity.spam.report
      }
    });
  }

  markAsSpam() {
    this.updateSpamStatus(false);
  }

  markNotSpam() {
    this.updateSpamStatus(true);
  }

  private updateSpamStatus(allow: boolean) {
    this.formSpamReport = this.fb.group({
      only: [null, Validators.required],
      reason: ['']
    });

    const dialogRef = this.dialog.open(DialogComponent, {
      data: {
        header: allow ? 'Mark as not spam' : 'Mark as spam',
        content: this.templateSpamReport,
        buttons: [{
          text: 'Cancel',
          role: 'cancel'
        }, {
          text: 'Ok',
          color: 'primary',
          handler: () => this.formSpamReport.valid ? this.formSpamReport.value : false
        }]
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((response: any) => {
      if (response) {
        this.activitiesService.toggleSpamStatus(this.activity).toPromise().then((res: any) => {
          this.activity.hydrate(res.extract());
        });
        if (response.only === false) {
          if (allow) {
            this.activitiesService.allowEmail(this.activity.from, response.reason).toPromise();
          } else {
            this.activitiesService.blockEmail(this.activity.from, response.reason).toPromise();
          }
        }
      }
    });
  }

  openAttachedDocument(id: string) {
    this.documentsService.getDocumentInfo(id).toPromise().then((docInfo: DocumentFileInfo) => {
      window.open(docInfo.url, '_blank');
    });
  }

  openAttachedDocumentsList(documents: ActivityModel['documents']) {
    this.dialog.open(DocumentsListComponent, {
      data: {
        title: 'Attachments',
        documents: documents.map(doc => new DocumentFileInfo().hydrate({ _id: doc.id, fileName: doc.name }))
      },
      width: '700px'
    });
  }

  markAsSeen() {
    this.activitiesService.markActivityAsSeen(this.activity).toPromise().then((res: ActivityModel) => {
      this.activity.hydrate(res.extract());
    });
  }

  markAsUnseen() {
    this.activitiesService.markActivityAsUnseen(this.activity).toPromise().then((res: ActivityModel) => {
      this.activity.hydrate(res.extract());
    });
  }

  showActivityEdit() {
    const activity = this.activity;

    const dialogRef = this.dialog.open(ActivityCreateComponent, {
      data: { activity }
    });

    dialogRef.afterClosed().toPromise().then((updatedActivity: ActivityModel) => {
      if (updatedActivity) {
        this.activity.hydrate(updatedActivity.extract())
      }
    });
  }

  removeActivity() {
    const dialogRef = this.dialog.open(DialogComponent, {
      disableClose: true,
      autoFocus: false,
      data: {
        header: 'Delete Activity',
        content: 'Type "delete" to delete this activity',
        inputs: [{
          name: 'action',
          type: 'text',
          placeholder: 'Type \'delete\' here',
          validators: [Validators.required, Validators.pattern(/^delete$/i)]
        }],
        buttons: [
          { text: 'Cancel', role: 'cancel', cssClass: 'bg-primary-100' },
          { text: 'Delete', role: 'submit', color: 'accent' }
        ]
      }
    });

    dialogRef.afterClosed().toPromise().then(data => {
      if (data) {
        this.activitiesService.remove(this.activity._id).toPromise().then(() => {
          this.activityRemoved.emit();
        }).catch((res: any) => {
          const errorMessage = res.error?.message ? res.error.message : 'Activity could not be deleted. Please try again later';
          this.snackBar.open(errorMessage, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        });
      }
    });
  }

  _getUndeliveredReason() {
    let reason = this.activity.emailLog.reason.replace('{"errors":[{"message":"', '');
    reason = reason.replace('","field":"from","help":null}]}', '');
    return reason;
  }

}
