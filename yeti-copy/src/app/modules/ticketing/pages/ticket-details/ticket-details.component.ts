import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { MatSelect } from '@angular/material/select';
import { forkJoin } from 'rxjs';
import { tap, map, delayWhen } from 'rxjs/operators';

import { TicketModel, Reference } from '../../models/ticket.model';
import { TicketsService } from '../../services/tickets.service';
import { ReferencesService } from '../../services/references.service';
import { ActivitiesService } from 'src/app/modules/activities/services/activities.service';
import { ActivityModel } from 'src/app/modules/activities/models/activity.model';
import { TicketEditComponent } from '../../components/ticket-edit/ticket-edit.component';
import { AssignToComponent } from './assign-to/assign-to.component';
import { AddDocumentComponent } from './add-document/add-document.component';
import { BoardModel } from '../../models/board.model';
import { BoardsService } from '../../services/boards.service';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { StackModel } from '../../models/stack.model';
import { StacksService } from '../../services/stacks.service';
import { AttachmentsListComponent } from './attachments-list/attachments-list.component';
import { TicketCreateComponent } from '../../components/ticket-create/ticket-create.component';
import { DialogButton } from 'src/app/shared/components/dialog/dialog.interfaces';
import { LayoutService } from 'src/app/layout/layout.service';
import { ActivityCreateComponent } from 'src/app/modules/activities/components/activity-create/activity-create.component';
import { AccountService } from 'src/app/modules/account/services/account.service';

interface ExtendedReference extends Reference {
  __document: any;
}

interface DraftActivityModel extends ActivityModel {
  __draftId: number;
}

@Component({
  selector: 'app-ticket-details',
  templateUrl: './ticket-details.component.html',
  styleUrls: ['./ticket-details.component.scss']
})
export class TicketDetailsComponent implements OnInit, OnDestroy {

  @ViewChild('ticketStack', { read: MatSelect }) stackSelect: MatSelect;

  ticket: TicketModel;
  activities: ActivityModel[];
  references: ExtendedReference[];
  boards: BoardModel[];
  stacks: StackModel[];

  pageReady = false;
  currentTimestamp: number;
  preOpenActivity: string;

  newActivities: ActivityModel[];
  draftActivities: any[];
  minimizedDrafts: ActivityModel[] = [];
  draftsSavingInterval: any;
  draftsSavingRequired: boolean;

  constructor(private route: ActivatedRoute, private ticketsService: TicketsService, private refService: ReferencesService, private layoutService: LayoutService,
              private activitiesService: ActivitiesService, private accountService: AccountService, private snackBar: MatSnackBar, public dialog: MatDialog,
              private boardService: BoardsService, private router: Router, private stacksService: StacksService) { }

  ngOnInit() {
    const paramTicketId = this.route.snapshot.paramMap.get('id');
    this.preOpenActivity = this.route.snapshot.fragment;
    this.currentTimestamp = new Date().getTime();

    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Ticket', link: ['/ticketing/board'] },  { label: this.route.snapshot.parent.params.id }],
      createButton: { label: 'Create Ticket', callback: () => this.dialog.open(TicketCreateComponent, { disableClose: true }) },
      searchInput: {
        placeholder: 'Search for tickets',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['ticketing/search', value]); } }).bind(this)
      }
    });

    forkJoin([
      this.ticketsService.getTicket(paramTicketId).pipe(
        tap((ticket: TicketModel) => this.ticket = ticket),
        delayWhen((ticket: TicketModel) => {
          return this.getExtendedReferences(ticket.references).pipe(
            tap((references) => this.references = references)
          );
        }),
        delayWhen((ticket: TicketModel) => {
          return this.getBoards(ticket.board).pipe(
            tap((boards: BoardModel[]) => this.boards = boards)
          );
        })
      ),
      this.stacksService.findStacks().pipe(
        tap((stacks: StackModel[]) => this.stacks = stacks)
      ),
      this.activitiesService.getAll(`ticketId eq ${paramTicketId}`).pipe(
        tap((activities: ActivityModel[]) => { this.activities = activities; }),
        tap((activities: ActivityModel[]) => { this.newActivities = activities.filter(_ => !_.seen); }),
        tap(() => { this.draftActivities = this.ticketsService.getActivityDrafts(paramTicketId); })
      )
    ]).toPromise().then(() => {
      this.pageReady = true;
    });

    this.draftsSavingInterval = setInterval(() => {
      if (this.draftsSavingRequired) { this.uploadActivityDrafts(); }
      this.draftsSavingRequired = false;
    }, 5000);
  }

  ngOnDestroy() {
    clearInterval(this.draftsSavingInterval);
  }

  private getBoards(boards: string[]): Observable<BoardModel[]> {
    const req = [];
    boards.forEach((board) => {
      req.push(this.boardService.getBoard(board));
    });
    return forkJoin(req) as Observable<BoardModel[]>;
  }

  private getExtendedReferences(references: Reference[]) {
    const req = [];
    references.forEach((reference) => {
      req.push(this.refService.getRefDocument(reference).pipe(
        map((document) => Object.assign(reference, { __document: document }))
      ));
    });
    return forkJoin(req) as Observable<ExtendedReference[]>;
  }

  isSameDay(timestamp: number) {
    return (new Date().getTime() / 1000 - timestamp) < 86400;
  }

  isSameYear(timestamp: number) {
    return (new Date().getTime() / 1000 - timestamp) < 31536000;
  }

  updateNewActivites() {
    this.newActivities = this.activities.filter(_ => !_.seen);
  }

  openTicketEdit(ticket: TicketModel) {
    const dialogRef = this.dialog.open(TicketEditComponent, {
      data: { ticket },
      width: '650px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((response: TicketModel) => {
      if (response) { this.ngOnInit(); }
    });
  }

  openAssignTicket(ticket: TicketModel) {
    const dialogRef = this.dialog.open(AssignToComponent, {
      data: { ticket },
      width: '650px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((response: TicketModel) => {
      if (response) { this.ngOnInit(); }
    });
  }

  openAddDocumentsToTicket(ticket: TicketModel) {
    const dialogRef = this.dialog.open(AddDocumentComponent, {
      data: { ticket },
      width: '650px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((response: TicketModel) => {
      if (response) { this.ngOnInit(); }
    });
  }

  archiveTicket(ticket: TicketModel) {
    this.dialog.open(DialogComponent, {
      width: '450px',
      data: {
        header: 'Archive ticket',
        content: 'Are you sure you want to archive this ticket?',
        buttons: [
          {
            text: 'Cancel',
            cssClass: 'bg-primary-400',
            role: 'cancel'
          },
          {
            text: 'Ok',
            color: 'accent',
            handler: () => {
              this.ticketsService.archiveTicket(ticket).toPromise().then(() => {
                ticket.archived = true;
              }).catch((res: any) => {
                this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000 });
              });
            }
          }
        ]
      }
    });
  }

  restoreTicket(ticket: TicketModel) {
    const _ticket = new TicketModel().hydrate(ticket.extract());
    _ticket.archived = false;

    this.dialog.open(DialogComponent, {
      width: '450px',
      data: {
        header: 'Restore ticket',
        content: 'Are you sure you want to restore this ticket?',
        buttons: [
          {
            text: 'Cancel',
            cssClass: 'bg-primary-400',
            role: 'cancel'
          },
          {
            text: 'Ok',
            color: 'accent',
            handler: () => {
              this.updateTicket(_ticket).toPromise().catch((res: any) => {
                this.snackBar.open(res.error.message, '', { duration: 3000 });
              });
            }
          }
        ]
      }
    });
  }

  changeTicketStack(event, ticket: TicketModel) {
    this.dialog.open(DialogComponent, {
      width: '450px',
      data: {
        header: 'Move ticket',
        content: 'Are you sure you want to move this ticket?',
        buttons: [
          {
            text: 'Cancel',
            cssClass: 'bg-primary-400',
            role: 'cancel',
            handler: () => {
              this.stackSelect.value = '';
            }
          },
          {
            text: 'Ok',
            color: 'accent',
            handler: () => {
              const _ticket = new TicketModel().hydrate(ticket.extract());
              _ticket.stack = event.value;

              this.updateTicket(_ticket).toPromise().then(response => {
                this.stackSelect.value = '';
              }).catch((res: any) => {
                this.stackSelect.value = '';
                this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000 });
              });
            }
          }
        ]
      }
    });
  }

  removeReference(index: number) {
    const linked = this.findLinkedDocument(this.references[index]);
    const content = linked ? 'Another document was found to be linked to this one.<br />What do you want to do ?' : 'Are you sure you want to remove this document?';
    const buttons = [{
      text: 'Cancel',
      cssClass: 'bg-primary-400',
      role: 'cancel'
    }] as DialogButton[];

    const updateFn = () => {
      const _ticket = new TicketModel().hydrate(this.ticket.extract());
      _ticket.references = this.references.map(ref => ({ id: ref.id, type: ref.type, linkedDocument: ref.linkedDocument }));

      this.updateTicket(_ticket).toPromise().then(() => {
        dialogRef.close();
      }).catch((res:any) => {
        this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000 });
        // TODO: restore references if update failed
      });
    };

    if (linked) {
      buttons.push({
        text: 'Keep Linked Document',
        cssClass: 'bg-primary-500',
        color: 'primary',
        handler: () => {
          delete linked.linkedDocument;
          this.references.splice(index, 1);
          updateFn();
        }
      });
      buttons.push({
        text: 'Delete Both',
        color: 'accent',
        handler: () => {
          this.references.splice(index, 1);
          this.references.splice(this.references.indexOf(linked), 1);
          updateFn();
        }
      });
    } else {
      buttons.push({
        text: 'Ok',
        color: 'accent',
        handler: () => {
          this.references.splice(index, 1);
          updateFn();
        }
      });
    }

    const dialogRef = this.dialog.open(DialogComponent, {
      width: '450px',
      data: {
        header: 'Remove Document',
        content,
        buttons
      }
    });
  }

  private findLinkedDocument(reference: Reference) {
    return this.references.find((ref: Reference) => ref.linkedDocument?.type === reference.type && ref.linkedDocument?.id === reference.id);
  }

  private updateTicket(ticket: TicketModel) {
    return this.ticketsService.updateTicket(ticket).pipe(
      tap((response: TicketModel) => this.ticket.hydrate(response.extract()))
    );
  }

  openAttachedDocumentsList(documents){
    this.dialog.open(AttachmentsListComponent, {
      data: { documents },
      width: '700px'
    });
  }

  /**
   * --------------------------------- Minimized drafts ---------------------------------
   */

  removeMinimizedDraft(activity: ActivityModel) {
    const index = this.minimizedDrafts.findIndex(el => el === activity);
    this.minimizedDrafts.splice(index, 1);
  }

  openMinimizedActivityDraft(activity: ActivityModel) {
    this.showActivityCreate(activity);
    this.removeMinimizedDraft(activity);
  }

  openMinimizedActivityDraftFull(activity: ActivityModel) {
    this.showActivityCreate(activity, true);
    this.removeMinimizedDraft(activity);
  }

  /**
   * --------------------------------- Activity Create ---------------------------------
   */

  showActivityCreate(activity: ActivityModel | DraftActivityModel, fullscreen?: boolean) {
    activity.ticketId = this.ticket._id;
    activity.references = this.ticket.references.map((ref) => ref.id);
    activity.topic = activity.topic || this.boards[0].defaultTopic;

    const onDelete = (deleted: DraftActivityModel) => {
      this.confirmAndRemoveActivityDraft(deleted).toPromise().then((response) => {
        if (response) { dialogRef.close(); }
      });
    };

    const customerId = this.ticket.references.find(ref => ref.type === 'customers')?.id;
    const dialogRef = this.dialog.open(ActivityCreateComponent, {
      data: {
        activity,
        customerId,
        fullscreen,
        onMinimize: (minimized: ActivityModel) => {
          dialogRef.close();
          this.minimizedDrafts.push(minimized);
        },
        onChanges: (changes: ActivityModel) => {
          if (!dialogRef.componentInstance.dialogData.onDelete) {
            dialogRef.componentInstance.dialogData.onDelete = onDelete;
          }
          this.updateCurrentActivityDraft(changes as DraftActivityModel);
        },
        onDelete: (activity as DraftActivityModel).__draftId ? onDelete : null
      }
    });

    dialogRef.afterClosed().toPromise().then((created: ActivityModel) => {
      if (created) {
        this.removeActivityDraft(activity as DraftActivityModel);
        this.activities.unshift(created);
      }
    });
  }

  openEmailCreate() {
    const activity = new ActivityModel().hydrate({
      type: 'EMAIL',
      body: `<br/><br/>${this.accountService.getCurrentAccount().signature || ''}`
    });
    this.showActivityCreate(activity);
  }

  openNoteCreate() {
    const activity = new ActivityModel().hydrate({
      type: 'NOTE'
    });
    this.showActivityCreate(activity);
  }

  openDocumentCreate() {
    const activity = new ActivityModel().hydrate({
      type: 'DOCUMENT'
    });
    this.showActivityCreate(activity);
  }

  openEmailReply(activity: ActivityModel) {
    const currentUser = this.accountService.getCurrentAccount();
    const signature = currentUser.signature || '';
    const originalDate = new Date();

    originalDate.setTime(activity.createdat * 1000);

    const newActivity = new ActivityModel().hydrate({
      type: 'EMAIL',
      subject: 'Re: ' + activity.subject,
      body: '<br/><br/>' + signature + `<br/><br/>On ${originalDate.toUTCString()} ${activity.from} wrote:<br/>` + activity.body,
      from: this.boards[0].defaultEmail,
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
      subject: 'Fw: ' + activity.subject,
      body: `<br/><br/>${signature}<br/><br/>---------- Forwarded message ---------<br/>${fwHeaders}<br/>${fwMessage}`,
      from: this.boards[0].defaultEmail,
      documents: activity.documents,
      replyToActivityId: activity._id
    });

    this.showActivityCreate(newActivity);
  }

  /**
   * --------------------------------- Activity Drafts ---------------------------------
   */

  updateCurrentActivityDraft(activity: DraftActivityModel) {
    if (activity.__draftId) {
      const index = this.draftActivities.findIndex(el => el.__draftId === activity.__draftId);
      this.draftActivities[index] = activity;
    } else {
      activity.__draftId = new Date().getTime();
      this.draftActivities.push(activity);
    }
    this.draftsSavingRequired = true;
  }

  uploadActivityDrafts() {
    this.ticketsService.updateActivityDrafts(this.route.snapshot.paramMap.get('id'), this.draftActivities).toPromise();
  }

  removeActivityDraft(activity: DraftActivityModel) {
    const index = this.draftActivities.findIndex(el => el.__draftId === activity.__draftId);
    if (index >= 0) {
      this.draftActivities.splice(index, 1);
      this.uploadActivityDrafts();
    }
  }

  confirmAndRemoveActivityDraft(activity: DraftActivityModel) {
    return this.dialog.open(DialogComponent, {
      width: '450px',
      data: {
        header: 'Are you sure you want to delete this draft?',
        content: '<strong>Note</strong>: All your unsaved changes will be lost',
        buttons: [
          { text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel' },
          { text: 'Delete', color: 'accent', handler: () => this.removeActivityDraft(activity) }
        ]
      }
    }).afterClosed().pipe(
      map((response) => !!response)
    );
  }
}
