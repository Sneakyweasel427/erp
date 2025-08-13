import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ProjectModel } from '../../../models';

interface ModalData {
  project: ProjectModel;
}
@Component({
  selector: 'app-project-participants-preview',
  templateUrl: './project-participants-preview.component.html' 
})
export class ProjectParticipantsPreviewComponent implements OnInit {

 
  constructor(private dialogRef: MatDialogRef<ProjectParticipantsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private dialog: MatDialog) { }

  ngOnInit(): void {
  }
  cancel(): void {
    this.dialogRef.close();
  }

}
