import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { ProjectModel } from '../../../models';
import { ProjectDetailsService } from '../project-details.service';

@Component({
  selector: 'app-project-information',
  templateUrl: './project-information.component.html'
})
export class ProjectInformationComponent implements OnInit, OnDestroy {

  project: ProjectModel;
  projectDetailsSubscription: Subscription;

  constructor(private pageService: ProjectDetailsService) { }

  ngOnInit() {
    this.projectDetailsSubscription = this.pageService.projectDetails.subscribe((project: ProjectModel) => {
      this.project = project;
    });
  }

  ngOnDestroy() {
    this.projectDetailsSubscription.unsubscribe();
  }

  projectChanged(project: ProjectModel) {
    this.pageService.projectDetails.next(project);
  }
}
