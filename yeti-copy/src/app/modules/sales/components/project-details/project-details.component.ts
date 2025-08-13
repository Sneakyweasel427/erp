import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';

import { ProjectsService } from '../../services';
import { ProjectModel, ParticipantModel } from '../../models';
import { ProjectEditBasicInfoComponent } from './project-edit-basic-info/project-edit-basic-info.component';
import { ProjectAddParticipantComponent } from './project-add-participant/project-add-participant.component';
import { ConfirmActionComponent } from '../../../../shared/components/confirm-action/confirm-action.component';
import { ProjectEditParticipantComponent } from './project-edit-participant/project-edit-participant.component';

@Component({
  selector: 'app-project-details',
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss']
})

export class ProjectInfoComponent implements OnInit {

  @Input() project: ProjectModel;
  @Input() readonly: boolean;

  @Output() updated: EventEmitter<ProjectModel> = new EventEmitter();

  isColVisible: boolean;

  constructor(private projectService: ProjectsService, private snackBar: MatSnackBar, private dialog: MatDialog) {}

  ngOnInit() { }

  showEditBasicInfoModal() {
    const dialogRef = this.dialog.open(ProjectEditBasicInfoComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {project: this.project}
    });

    dialogRef.afterClosed().subscribe((project?: ProjectModel | undefined) => {
      if (project) {
        this.project = project;
        this.updated.emit(this.project);
      }
    });
  }

  showAddNewParticipantModal() {
    const dialogRef = this.dialog.open(ProjectAddParticipantComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {project: this.project}
    });

    dialogRef.afterClosed().subscribe((project?: ProjectModel | undefined) => {
      if (project) {
        this.project = project;
        this.updated.emit(this.project);
      }
    });
  }

  showEditParticipantModal(participant: ParticipantModel) {
    const dialogRef = this.dialog.open(ProjectEditParticipantComponent , {
      disableClose: true,
      panelClass: 'dialog-size-medium',
      data: {
        project: this.project,
        participant
      }
    });

    dialogRef.afterClosed().subscribe((project?: ProjectModel | undefined) => {
      if (project) {
        this.project = project;
        this.updated.emit(this.project);
      }
    });
  }

  showRemoveParticipantModal(index: number) {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      disableClose: true,
      data: {
        header: 'Delete participant from project',
        pattern: 'delete',
        patternLabel: 'Type "delete" to remove this participant'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        const projectCopy = new ProjectModel().hydrate(this.project.extract());
        this.project.participants.splice(index, 1);
        projectCopy.participants = this.project.participants;
        this.projectService.update(projectCopy).toPromise().then((project) => {
          this.project = project;
          this.updated.emit(this.project);
          this.snackBar.open('Participant was deleted successfully.', '', {duration: 3000, panelClass: ['bg-success', 'text-white'] });
        }).catch((res:any) => this.snackBar.open(res.error.message || 'There was an error', '', {duration: 3000 , panelClass: ['bg-accent', 'text-white'] }));
      }
    });
  }
}
