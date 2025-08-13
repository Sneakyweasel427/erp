import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, merge, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ProjectModel, ParticipantModel } from '../../models';
import { ProjectsService } from '../../services';
import { ProjectFormsService } from '../../forms/project-forms.service';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { ProjectSettingsModel } from '../../models/project-settings.model';
import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from 'src/app/core/services';

@Component({
  selector: 'app-project-create',
  templateUrl: './project-create.component.html',
})
export class ProjectCreateComponent implements OnInit, OnDestroy {

  formBasicInfo: FormGroupTyped<Partial<ProjectModel>>;
  formParticipants: FormGroupTyped<Partial<ProjectModel>>;

  loading: boolean;
  saving: boolean;

  projectSettings: ProjectSettingsModel;

  formsChanged: boolean;
  formsChangeSub: Subscription;

  constructor(private projectService: ProjectsService, private projectFormService: ProjectFormsService, private router: Router,
              public dialog: MatDialog, private layoutService: LayoutService, private snackBar: MatSnackBar, private authService: AuthService) {
  }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'New Project'
    });

    this.fetchFormsRequiredData();

    this.formBasicInfo = this.projectFormService.getProjectBasicInfoForm();
    this.formParticipants = this.projectFormService.getProjectParticipantsForm();
    this.addNewParticipant();

    this.formsChangeSub = merge(
      this.formBasicInfo.valueChanges,
      this.formParticipants.valueChanges
    ).subscribe(() => {
      this.formsChanged = true;
    });
  }

  ngOnDestroy() {
    this.formsChangeSub.unsubscribe();
  }

  fetchFormsRequiredData() {
    this.loading = true;

    forkJoin([
      this.projectService.getProjectSettings().pipe(tap((settings) => this.projectSettings = settings))
    ]).toPromise().catch((res:any ) => {
      const snackBarRef = this.snackBar.open(res.error.message || 'There was an error', 'Retry', { panelClass: ['bg-accent-600', 'text-white'] });
      snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
    }).finally(() => this.loading = false);
  }

  addNewParticipant() {
    const newParticipantForm = this.projectFormService.getNewParticipantForm();
    newParticipantForm.markAsUntouched();
    (this.formParticipants.get('participants') as FormArrayTyped<ParticipantModel>).push(newParticipantForm);
  }

  removeParticipant(i: number) {
    (this.formParticipants.get('participants') as FormArrayTyped<ParticipantModel>).removeAt(i);
  }

  cancelProjectCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
          panelClass: 'dialog-size-auto',
          data: {
            content: '<span class="fs-18">Are your sure you want to cancel?</span>',
            panelClass: 'dialog-size-small',
            buttons: [
              { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
              { text: 'Yes', color: 'accent', handler: () => { this.router.navigate(['sales', 'projects']); }}
            ]
          }
        }
      );
    } else {
      this.router.navigate(['sales', 'projects']);
    }
  }

  handleSave() {
    if (this.formParticipants.invalid) {
      this.formParticipants.markAllAsTouched();
      return;
    }

    this.saving = true;

    const project = new ProjectModel().hydrate(this.formBasicInfo.value)
                                      .hydrate(this.formParticipants.value);
    project.description.installdate = this.formBasicInfo.value.description.installdate / 1000;

    this.projectService.create(project).toPromise().then((newProject: ProjectModel) => {
      setTimeout(() => {
        this.router.navigate(['sales', 'projects',  newProject._id]);
      });
    }).catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.saving = false);
  }
}
