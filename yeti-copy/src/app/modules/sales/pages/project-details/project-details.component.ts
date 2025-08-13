import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from 'src/app/core/services/auth.service';
import { RESOURCE_TYPE } from 'src/app/layout/components/timeline/timeline.component';
import { LayoutService } from '../../../../layout/layout.service';
import { ProjectModel } from '../../models';
import { ProjectsService } from '../../services';
import { ProjectDetailsService } from './project-details.service';

@Component({
  selector: 'app-project-details-page',
  templateUrl: './project-details.component.html'
})
export class ProjectDetailsComponent implements OnInit, OnDestroy {

  navLinks = [
    {
      label: 'Project Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private layoutService: LayoutService, private projectsService: ProjectsService,
              private pageService: ProjectDetailsService, private authService: AuthService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Project', link: ['/sales/projects'] },  { label: this.route.snapshot.parent.params.id }],
      createButton: this.authService.isAllowed('projects.methods.create') ? { label: 'New Project', callback: () => this.router.navigate(['/', 'sales', 'projects', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for projects',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'sales', 'projects'], { queryParams: { search: value } }); } }).bind(this)
      },
      timelinePanel: {
        resource: RESOURCE_TYPE.PROJECT,
        id: this.route.snapshot.parent.params.id
      }
    });

    if (this.authService.isAllowed('orders.methods.read')){
      this.navLinks.push({
        label: 'Orders',
        path: './orders'
      })
    }
    if (this.authService.isAllowed('orders.methods.read')){
      this.navLinks.push({
        label: 'Items',
        path: './items'
      })
    }
    if (this.authService.isAllowed('activities.methods.read')){
      this.navLinks.push({
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }

    this.projectsService.getProject(this.route.snapshot.parent.params.id).toPromise().then((project: ProjectModel) => {
      this.pageService.projectDetails.next(project);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.projectDetails.next(null);
  }
}
