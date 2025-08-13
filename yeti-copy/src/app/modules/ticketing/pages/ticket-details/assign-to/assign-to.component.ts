import { Component, OnInit, Inject } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';
import { MatDialogRef, MatDialog, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';

import { UserModel } from 'src/app/modules/settings/models/user.model';
import { UsersService } from 'src/app/modules/settings/services/users.service';
import { SkelethonConfig, SKELETHON_COLUMN_TYPE } from 'src/app/shared/components/skelethon/skelethon.component';
import { TicketModel } from '../../../models/ticket.model';
import { TicketsService } from '../../../services/tickets.service';

export interface DialogData {
  ticket: TicketModel;
}
@Component({
  selector: 'app-assign-to',
  templateUrl: './assign-to.component.html',
  styleUrls: ['./assign-to.component.scss']
})
export class AssignToComponent implements OnInit {

  pageReady = false;
  
  formControl = new UntypedFormControl([]);
  ticket: TicketModel;
  users: UserModel[];

  skelethonConfig: SkelethonConfig;

  constructor(@Inject(MAT_DIALOG_DATA) public modalData: DialogData, public dialogRef: MatDialogRef<AssignToComponent>, public dialog: MatDialog, private snackBar: MatSnackBar,
              private usersService: UsersService, private ticketsService: TicketsService) { }

  ngOnInit(): void {
    this.ticket = new TicketModel().hydrate(this.modalData.ticket.extract());

    this.formControl.setValue(this.ticket.assignedto);
    if (this.ticket.stack !== 'INBOX') {
      this.formControl.setValidators(Validators.required);
    }

    this.skelethonConfig = {
      columnClass: 'p-3',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE }] },
      ]
    };

    forkJoin([
      this.usersService.findUserAccounts()
    ]).subscribe(([users]) => {
      this.users = users;
      this.pageReady = true;
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  save() {
    if (this.formControl.invalid) { return; }

    this.ticket.hydrate({
      assignedto: this.formControl.value
    });

    this.ticketsService.updateTicket(this.ticket).toPromise().then((response: TicketModel) => {
      this.dialogRef.close(response);
    }).catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000 });
    });
  }
}
