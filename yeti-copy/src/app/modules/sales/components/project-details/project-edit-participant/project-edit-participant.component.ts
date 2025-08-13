import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ProjectModel, ParticipantModel } from '../../../models';
import { CustomersService } from '../../../../customers/services';
import { CustomerModel } from '../../../../customers/models';
import { ProjectFormsService } from '../../../forms/project-forms.service';
import { ProjectsService } from '../../../services';

interface ModalData {
  project: ProjectModel | string;
  participant: ParticipantModel;
}

@Component({
  selector: 'app-project-edit-participant',
  templateUrl: './project-edit-participant.component.html'
})
export class ProjectEditParticipantComponent implements OnInit {

  form: FormGroupTyped<Partial<ParticipantModel>>;

  loading: boolean;
  errorMessage: string;

  project: ProjectModel;
  projectParticipantIndex: number;
  customer: CustomerModel;

  constructor(public dialogRef: MatDialogRef<ProjectEditParticipantComponent>, private projectFormService: ProjectFormsService, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              public dialog: MatDialog, private customersService: CustomersService, private projectService: ProjectsService, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loading = true;

    this.form = this.projectFormService.getNewParticipantForm();

    const projectId = this.modalData.project instanceof ProjectModel ? this.modalData.project._id : this.modalData.project;

    forkJoin([
      this.projectService.getProject(projectId, { lock: 'true' }).pipe(tap((project) => this.project = project)),
      this.customersService.getCustomer(this.modalData.participant.custno).pipe(tap((customer) => this.customer = customer))
    ]).toPromise().then(() => {
      this.projectParticipantIndex = this.project.participants.findIndex(el => this.modalData.participant.custno === el.custno && this.modalData.participant.type === el.type);
      this.form.patchValue(this.modalData.participant);
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000 } );
    }).finally(() => {
      this.loading = false;
    });
  }

  cancel() {
    this.projectService.getProject(this.project._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

  save() {
    if (this.form.invalid) {
      this.form.markAsTouched();
      return;
    }

    this.loading = true;

    this.project.participants[this.projectParticipantIndex] = new ParticipantModel().hydrate(this.form.value);

    this.projectService.update(this.project).toPromise().then(() => {
      this.dialogRef.close(this.project);
      this.snackBar.open('Participant was updated successfully.', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res:any) => {
      this.errorMessage = res.error?.message || 'Participant could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }
}
