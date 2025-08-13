import { Component, OnInit, Inject } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MatDialog, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';

import { UserModel } from 'src/app/modules/settings/models/user.model';
import { UsersService } from 'src/app/modules/settings/services/users.service';
import { BoardsService } from '../../services/boards.service';
import { BoardModel } from '../../models/board.model';
import { SkelethonConfig, SKELETHON_COLUMN_TYPE } from 'src/app/shared/components/skelethon/skelethon.component';
import { TicketsService } from '../../services/tickets.service';
import { TicketModel } from '../../models/ticket.model';

export interface DialogData {
  ticket: TicketModel;
}

@Component({
  selector: 'app-ticket-edit',
  templateUrl: './ticket-edit.component.html',
  styleUrls: ['./ticket-edit.component.scss']
})
export class TicketEditComponent implements OnInit {

  ready = false;
  form: FormGroup;
  ticket: TicketModel;
  users: UserModel[];
  boards: BoardModel[];

  skelethonConfig: SkelethonConfig;
  recentTags: string[];
  defaultDueDate = null;

  constructor(@Inject(MAT_DIALOG_DATA) public modalData: DialogData, public dialogRef: MatDialogRef<TicketEditComponent>, public dialog: MatDialog, private formBuilder: UntypedFormBuilder,
              private usersService: UsersService, private boardsService: BoardsService, private ticketsService: TicketsService, private snackBar: MatSnackBar) { }

  ngOnInit(): void {
    this.ticket = new TicketModel().hydrate(this.modalData.ticket.extract());
    this.recentTags = this.ticketsService.getRecentTags();

    if (this.ticket.duedate) {
      this.defaultDueDate = new Date();
      this.defaultDueDate.setTime(this.ticket.duedate * 1000);
    }

    this.form = this.formBuilder.group({
      board: [this.ticket.board, Validators.required],
      stack: [this.ticket.stack, Validators.required],
      priority: [this.ticket.priority, Validators.required],
      duedate: [this.defaultDueDate],
      subject: [this.ticket.subject, Validators.required],
      assignedTo: [this.ticket.assignedto, (this.ticket.stack !== 'INBOX') ? Validators.required : null],
      tags: [this.ticket.tags]
    });

    forkJoin([
      this.boardsService.findBoards(),
      this.usersService.findUserAccounts()
    ]).subscribe(([boards, users]) => {
      this.boards = boards;
      this.users = users;
      this.ready = true;
    });

    this.skelethonConfig = {
      columnClass: 'p-3',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-8' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE }, { type: SKELETHON_COLUMN_TYPE.LINE }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE }] }
      ]
    };
  }

  cancel(): void {
    this.dialogRef.close();
  }

  save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) { return; }

    this.ticket.hydrate({
      board: this.form.value.board,
      stack: this.form.value.stack,
      subject: this.form.value.subject,
      priority: this.form.value.priority,
      duedate: (this.form.value.duedate) ? new Date(this.form.value.duedate).getTime() / 1000 : 0,
      assignedto: this.form.value.assignedTo,
      tags: this.form.value.tags
    });

    this.ticketsService.updateTicket(this.ticket).toPromise().then((response: TicketModel) => {
      this.dialogRef.close(response);
    }).catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000 });
    });
  }
}
