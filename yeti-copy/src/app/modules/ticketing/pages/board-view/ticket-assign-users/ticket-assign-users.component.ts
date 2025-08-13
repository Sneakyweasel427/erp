import { Component, OnInit, Inject } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

import { AccountService } from 'src/app/modules/account/services/account.service';
import { UserModel } from 'src/app/modules/settings/models/user.model';

export interface DialogData {
    users: UserModel[];
}

@Component({
    selector: 'app-ticket-assign-users',
    templateUrl: './ticket-assign-users.component.html',
    styleUrls: ['./ticket-assign-users.component.scss']
})
export class TicketAssignUsersComponent implements OnInit {

    fromControl = new UntypedFormControl([], Validators.required);
    users: UserModel[];

    constructor(@Inject(MAT_DIALOG_DATA) public modalData: DialogData, public dialogRef: MatDialogRef<TicketAssignUsersComponent>, private accountService: AccountService) { }

    ngOnInit(): void {
        const currentUser = this.accountService.getCurrentAccount();
        
        this.users = this.modalData.users;
        this.fromControl.setValue([{ userid: currentUser._id, username: currentUser.name }]);
    }

    cancel(): void {
        this.dialogRef.close();
    }

    save() {
        if (this.fromControl.invalid) { return; }

        this.dialogRef.close(this.fromControl.value);
    }
}
