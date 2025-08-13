import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { tap } from 'rxjs/operators';
import { forkJoin, lastValueFrom, merge, Subscription } from 'rxjs';

import { ParticipantModel, ProjectModel } from '../../models';
import { ProjectSettingsModel } from '../../models/project-settings.model';
import { ProjectsService } from '../../services';
import { ProjectFormsService } from '../../forms/project-forms.service';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';

interface ModalData {
  participant: ParticipantModel;
}
@Component({
  selector: 'app-project-create',
  templateUrl: './project-create.component.html'
})
export class ProjectCreateComponent implements OnInit, OnDestroy {

  formBasicInfo: FormGroupTyped<Partial<ProjectModel>>;
  formParticipants: FormGroupTyped<Partial<ProjectModel>>;

  loading: boolean;
  saving: boolean;
  errorMessage: string;

  participants: ParticipantModel[] = [];
  projectSettings: ProjectSettingsModel;

  formsChanged: boolean;
  formsChangeSub: Subscription;

  constructor(private projectsService: ProjectsService, private snackBar: MatSnackBar, private projectFormsService: ProjectFormsService,
              private dialogRef: MatDialogRef<ProjectCreateComponent>, private dialog: MatDialog, @Inject(MAT_DIALOG_DATA) public modalData: ModalData) { }

  ngOnInit(): void {
    this.loading = true;
    this.participants.push(this.modalData.participant);

    this.fetchFormsRequiredData();
    this.formBasicInfo = this.projectFormsService.getProjectBasicInfoForm();
    this.formParticipants = this.projectFormsService.getProjectParticipantsForm();
    this.addNewParticipant();

    (this.formParticipants.get('participants') as FormArrayTyped<ParticipantModel>).controls[0].patchValue(this.participants[0]);
    (this.formParticipants.get('participants') as FormArrayTyped<ParticipantModel>).controls[0].get('custname').disable();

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
      this.projectsService.getProjectSettings().pipe(tap((settings) => this.projectSettings = settings))
    ]).toPromise().catch((res: any ) => {
      const snackBarRef = this.snackBar.open(res.error.message || 'There was an error', 'Retry', { panelClass: ['bg-accent-600', 'text-white'] });
      lastValueFrom(snackBarRef.onAction()).then(() => this.fetchFormsRequiredData());
    }).finally(() => this.loading = false);
  }

  removeParticipant(i: number) {
    (this.formParticipants.get('participants') as FormArrayTyped<ParticipantModel>).removeAt(i);
  }

  addNewParticipant() {
    const newParticipantForm = this.projectFormsService.getNewParticipantForm();
    newParticipantForm.markAsUntouched();
    (this.formParticipants.get('participants') as FormArrayTyped<ParticipantModel>).push(newParticipantForm);
  }

  cancel() {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
          panelClass: 'dialog-size-auto',
          data: {
            content: '<span class="fs-18">Are your sure you want to cancel?</span>',
            panelClass: 'dialog-size-small',
            buttons: [
              { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
              { text: 'Yes', color: 'accent', handler: () => this.dialogRef.close()}
            ]
          }
        }
      );
    } else {
      this.dialogRef.close();
    }
  }

  save() {
    if (this.formParticipants.invalid || this.formBasicInfo.invalid) {
      this.formBasicInfo.markAllAsTouched();
      this.formParticipants.markAllAsTouched();
      return;
    }

    this.saving = true;

    const project = new ProjectModel().hydrate(this.formBasicInfo.value)
      .hydrate(this.formParticipants.value);
    project.participants[0].custname = this.participants[0].custname;
    project.description.installdate = this.formBasicInfo.value.description.installdate / 1000;

    lastValueFrom(this.projectsService.create(project)).then((newProject: ProjectModel) => {
      this.dialogRef.close(newProject);
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error.message : 'There was an error';
    }).finally(() => this.saving = false);
  }

}
