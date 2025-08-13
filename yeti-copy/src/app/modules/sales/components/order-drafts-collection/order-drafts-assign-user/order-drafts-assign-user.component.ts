import { Component, Inject, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { OrderModel } from '../../../models';
import { OrderDraftsService } from '../../../services/order-drafts.service';
import { OrderDraftsFormsService } from '../../../forms/order-drafts-forms.service';
import { UserModel } from '../../../../settings/models';
import {UsersService} from '../../../../settings/services';
import {forkJoin, from} from 'rxjs';
import {tap} from 'rxjs/operators';

interface ModalData {
  draft: OrderModel | string;
}

@Component({
  selector: 'app-order-drafts-assign-user',
  templateUrl: './order-drafts-assign-user.component.html'
})
export class OrderDraftsAssignUserComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  draft: OrderModel;
  formGroup: FormGroupTyped<Partial<OrderModel>>;

  users: UserModel[];

  constructor(private snackBar: MatSnackBar, private dialogRef: MatDialogRef<OrderDraftsAssignUserComponent>, private orderDraftsService: OrderDraftsService,
              @Inject(MAT_DIALOG_DATA) private modalData: ModalData, private orderDraftsFormsService: OrderDraftsFormsService, private usersService: UsersService) { }

  ngOnInit() {
    this.loading = true;
    this.formGroup = this.orderDraftsFormsService.getUserForm();
    const draftId = this.modalData.draft instanceof OrderModel ? this.modalData.draft._id : this.modalData.draft;
    this.orderDraftsService.getDraft(draftId, {lock: 'true'}).toPromise().then((draft) => {
      this.draft = draft;
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error?.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      forkJoin([
        from(this.usersService.getCollectionHandler().changeLimit(9999)).pipe(tap((users: UserModel[]) => this.users = users))
      ]).subscribe(() => {
        const currentUserIndex = this.users.findIndex((u) => u.name === this.draft.tracking.user);
        this.users.splice(currentUserIndex, 1);
        this.loading = false;
      });
    });
  }

  save() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }
    this.draft.hydrate(this.formGroup.value);
    this.dialogRef.close(this.draft);
  }

  cancel(): void {
    this.orderDraftsService.getDraft(this.draft._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

}
