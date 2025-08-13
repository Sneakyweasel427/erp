import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { ProjectModel } from '../../../models';
import { ProjectDetailsService } from '../project-details.service';

@Component({
  selector: 'app-project-orders',
  templateUrl: './project-orders.component.html',
  styleUrls: ['./project-orders.component.scss']
})
export class ProjectOrdersComponent implements OnInit, OnDestroy {

  project: ProjectModel;
  projectDetailsSubscription: Subscription;

  constructor(private pageService: ProjectDetailsService) { }

  ngOnInit() {
    this.projectDetailsSubscription = this.pageService.projectDetails.subscribe(project => this.project = project);
  }

  ngOnDestroy() {
    this.projectDetailsSubscription.unsubscribe();
  }

}