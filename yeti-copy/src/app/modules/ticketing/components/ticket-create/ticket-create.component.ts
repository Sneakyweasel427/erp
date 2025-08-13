import {Component, OnInit} from '@angular/core';
import {UntypedFormBuilder, Validators} from '@angular/forms';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {forkJoin} from 'rxjs';

import {UserModel} from 'src/app/modules/settings/models/user.model';
import {UsersService} from 'src/app/modules/settings/services/users.service';
import {BoardsService} from '../../services/boards.service';
import {BoardModel} from '../../models/board.model';
import {SKELETHON_COLUMN_TYPE, SkelethonConfig} from 'src/app/shared/components/skelethon/skelethon.component';
import {TicketsService} from '../../services/tickets.service';
import {TicketModel} from '../../models/ticket.model';

@Component({
  selector: 'app-ticket-create',
  templateUrl: './ticket-create.component.html',
  styleUrls: ['./ticket-create.component.scss']
})

export class TicketCreateComponent implements OnInit {

  form: FormGroup;
  users: UserModel[];
  boards: BoardModel[];
  recentTags: string[];

  ready: boolean;
  skelethonConfig: SkelethonConfig;

  constructor(public dialogRef: MatDialogRef<TicketCreateComponent>, public dialog: MatDialog, private formBuilder: UntypedFormBuilder, private snackBar: MatSnackBar,
              private usersService: UsersService, private boardsService: BoardsService, private ticketsService: TicketsService) {
  }

  ngOnInit(): void {
    this.ready = false;
    this.recentTags = this.ticketsService.getRecentTags();

    this.form = this.formBuilder.group({
      board: ['', Validators.required],
      stack: ['INBOX', Validators.required],
      priority: ['NORMAL', Validators.required],
      duedate: [''],
      subject: ['', Validators.required],
      body: [''],
      assignedTo: [[]],
      tags: [[]]
    });

    this.skelethonConfig = {
      columnClass: 'p-3',
      rows: [
        {columns: [{type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-8'}]},
        {columns: [{type: SKELETHON_COLUMN_TYPE.LINE}, {type: SKELETHON_COLUMN_TYPE.LINE}]},
        {columns: [{type: SKELETHON_COLUMN_TYPE.LINE}]},
        {columns: [{type: SKELETHON_COLUMN_TYPE.LINE}]}
      ]
    };

    forkJoin([
      this.boardsService.findBoards(),
      this.usersService.findUserAccounts()
    ]).subscribe(([boards, users]) => {
      this.boards = boards;
      this.users = users;
      this.ready = true;
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    const ticket = new TicketModel().hydrate({
      board: [this.form.value.board],
      stack: this.form.value.stack,
      subject: this.form.value.subject,
      body: this.form.value.body,
      priority: this.form.value.priority,
      duedate: (this.form.value.duedate) ? new Date(this.form.value.duedate).getTime() / 1000 : 0,
      assignedto: this.form.value.assignedTo,
      tags: this.form.value.tags
    });

    this.ticketsService.createTicket(ticket).toPromise().then((response: TicketModel) => {
      this.dialogRef.close(response);
    }).catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', '', {duration: 3000});
    });
  }
}
