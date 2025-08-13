import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ProjectModel } from '../../../models';
import { ProjectFormsService } from '../../../forms/project-forms.service';
import { ProjectsService } from '../../../services';
import { ProjectSettingsModel } from '../../../models/project-settings.model';

interface ModalData {
  project: ProjectModel | string;
}

@Component({
  selector: 'app-project-edit-basic-info',
  templateUrl: './project-edit-basic-info.component.html'
})
export class ProjectEditBasicInfoComponent implements OnInit {

  form: FormGroupTyped<Partial<ProjectModel>>;
  project: ProjectModel;
  projectsSettings: ProjectSettingsModel;
  loading: boolean;
  errorMessage: string;
  installDate = null;

  constructor(private dialogRef: MatDialogRef<ProjectEditBasicInfoComponent>, private projectFormService: ProjectFormsService,
              private projectService: ProjectsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData, private snackbar: MatSnackBar) {
  }

  ngOnInit() {
    this.loading = true;

    this.form = this.projectFormService.getProjectBasicInfoForm();

    const projectId = this.modalData.project instanceof ProjectModel ? this.modalData.project._id : this.modalData.project;

    forkJoin([
      this.projectService.getProject(projectId, {lock: 'true'}).pipe(tap((project: ProjectModel) => this.project = project)),
      this.projectService.getProjectSettings().pipe((tap((projectSettings) => this.projectsSettings = projectSettings)))
    ]).toPromise().then(() => {
      if (this.project.description.installdate) {
        this.installDate = new Date();
        this.installDate.setTime(this.project.description.installdate * 1000);
      }
      this.form.patchValue(this.project);
      this.form.get('description').get('installdate').setValue(this.installDate);
      this.form.markAllAsTouched();
    }).catch((res:any) => {
      this.dialogRef.close();
      this.snackbar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;

    this.project.hydrate(this.form.value);
    this.project.description.installdate = this.form.value.description.installdate / 1000;

    this.projectService.update(this.project).toPromise().then(() => {
      this.dialogRef.close(this.project);
      this.snackbar.open('Project was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res:any) => {
      this.errorMessage = res.error?.message || 'Project could not be updated.Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel() {
    this.projectService.getProject(this.project._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }
}
