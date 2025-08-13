import { Component, Input, OnInit } from '@angular/core';

import { ProjectModel } from '../../models';
import { ProjectSettingsModel } from '../../models/project-settings.model';
import { ProjectType } from '../../models/project.model';

@Component({
  selector: 'app-project-basic-info-form',
  templateUrl: './project-basic-info-form.component.html'
})
export class ProjectBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ProjectModel>>;
  @Input() projectSettings: ProjectSettingsModel;

  projectType: ProjectType;

  today: Date = new Date();
  
  constructor() { }

  ngOnInit(): void { }

  onTypeChange(event) {
    this.projectType = this.projectSettings.projecttype.find(type => type.type === event.value);
    this.formGroup.get('description.projecttype.description').setValue(this.projectType.description);
  }

}
