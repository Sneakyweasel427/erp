import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ParticipantModel } from '../../../models';
import { ProjectModel } from '../../../models';
import { ProjectFormsService } from '../../../forms/project-forms.service';
import { ProjectsService } from '../../../services';

interface ModalData {
  project: ProjectModel | string;
}

@Component({
  selector: 'app-project-add-participant',
  templateUrl: './project-add-participant.component.html'
})
export class ProjectAddParticipantComponent implements OnInit {

  form: FormGroupTyped<Partial<ParticipantModel>>;

  loading: boolean;
  errorMessage: string;
  project: ProjectModel;

  constructor(private dialogRef: MatDialogRef<ProjectAddParticipantComponent>, private projectFormService: ProjectFormsService,
              @Inject(MAT_DIALOG_DATA) private modalData: ModalData, private projectService: ProjectsService, private snackbar: MatSnackBar) { }

  ngOnInit() {
    this.loading = true;
    this.form = this.projectFormService.getNewParticipantForm();

    const projectId = this.modalData.project instanceof ProjectModel ? this.modalData.project._id : this.modalData.project;

    this.projectService.getProject( projectId , {lock: 'true'}).toPromise().then((project: ProjectModel) => {
      this.project = project;
    }).catch((res:any) => {
      this.dialogRef.close();
      this.snackbar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;

    const newParticipant = new ParticipantModel().hydrate(this.form.value);
    this.project.participants.push(newParticipant);

    this.projectService.update(this.project).toPromise().then(() => {
      this.dialogRef.close(this.project);
      this.snackbar.open('Project was updated successfully.', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res:any) => {
      this.errorMessage = res.error?.message || 'Participant could not be added.Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel() {
    this.projectService.getProject(this.project._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
