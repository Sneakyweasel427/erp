import { Component, OnInit, Input, Output, EventEmitter, ElementRef, AfterViewInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ActivityModel } from 'src/app/modules/activities/models/activity.model';
import { ActivitiesService } from 'src/app/modules/activities/services/activities.service';
import { EmailFlagComponent } from '../email-flag/email-flag.component';
import { TicketModel } from '../../../models/ticket.model';
import { TicketsService } from '../../../services/tickets.service';
import { AttachmentsListComponent } from '../attachments-list/attachments-list.component';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { DocumentFileInfo } from 'src/app/modules/documents/models/document.model';
import { DocumentsService } from 'src/app/modules/documents/services/documents.service';

@Component({
  selector: 'app-activities-list',
  templateUrl: './activities-list.component.html',
  styleUrls: ['./activities-list.component.scss']
})
export class ActivitiesListComponent implements OnInit, AfterViewInit {

  @Input() activities: ActivityModel[];
  @Input() ticket: TicketModel;
  @Input() readonly: boolean;
  @Input() preopen: string;

  @Output() emailReply = new EventEmitter<ActivityModel>();
  @Output() emailForward = new EventEmitter<ActivityModel>();

  indexOpenPanel: number;
  private dialogRef: MatDialogRef<any>;

  constructor(private dialog: MatDialog, private elementRef: ElementRef, private snackBar: MatSnackBar, private activitiesService: ActivitiesService,
              private ticketsService: TicketsService, private documentsService: DocumentsService) { }

  ngOnInit() {
    if (this.preopen) {
      this.indexOpenPanel = this.activities.findIndex((el: ActivityModel) => el._id === this.preopen);
    }
  }

  ngAfterViewInit() {
    if (this.preopen) {
      this.elementRef.nativeElement.ownerDocument.getElementById(this.preopen).scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  onPanelClosed(index: number) {
    if (index === this.indexOpenPanel) { this.indexOpenPanel = null; }
  }

  openSpamReport(activity) {
    this.dialog.open(DialogComponent, {
      data: {
        header: 'Spam Report',
        content: activity.spam.report
      }
    });
  }

  markAsSpam(activity, index) {
    this.dialogRef = this.dialog.open(EmailFlagComponent, {
      data: { title: 'Report Spam', email: activity.from, canArchive: true },
      disableClose: true
    });

    this.dialogRef.afterClosed().subscribe((response: any) => {
      if (response) {
        this.activitiesService.toggleSpamStatus(activity).subscribe((res: any) => {
          this.activities[index].hydrate(res.extract());
        });
        if (response.only === false) {
          this.activitiesService.blockEmail(activity.from, response.reason).subscribe();
        }
        if (response.archiveTicket === true) {
          this.ticketsService.archiveTicket(this.ticket).toPromise().then(() => {
            this.ticket.archived = true;
          }).catch((error: any) => {
            this.snackBar.open('There was an error archiving this ticket. Please try again', '', { duration: 3000 });
          });
        }
      }
    });
  }

  markNotSpam(activity, index) {
    this.dialogRef = this.dialog.open(EmailFlagComponent, {
      data: { title: 'Mark as not spam', email: activity.from, canArchive: false },
      disableClose: true
    });

    this.dialogRef.afterClosed().subscribe((response: any) => {
      if (response) {
        this.activitiesService.toggleSpamStatus(activity).subscribe((res: any) => {
          this.activities[index].hydrate(res.extract());
        });
        if (response.only === false) {
          this.activitiesService.allowEmail(activity.from, response.reason).subscribe();
        }
      }
    });
  }

  openAttachedDocument(id: string) {
    this.documentsService.getDocumentInfo(id).subscribe((docInfo: DocumentFileInfo) => {
      window.open(docInfo.url, '_blank');
    });
  }

  openAttachedDocumentsList(documents){
    this.dialogRef = this.dialog.open(AttachmentsListComponent, {
      data: { documents: documents },
      width: '700px'
    });
  }

  markAsSeen(activity, index){
    this.activitiesService.markActivityAsSeen(activity).subscribe((res: ActivityModel) => {
      this.activities[index].hydrate(res.extract());
    });
  }

  markAsUnseen(activity, index){
    this.activitiesService.markActivityAsUnseen(activity).subscribe((res: ActivityModel) => {
      this.activities[index].hydrate(res.extract());
    });
  }
}
