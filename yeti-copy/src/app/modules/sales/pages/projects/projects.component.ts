import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { ProjectModel } from '../../models';
import { ProjectsService } from '../../services';
import { LayoutService } from '../../../../layout/layout.service';
import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ProjectItemsPreviewComponent } from './project-items-preview/project-items-preview.component';
import { ProjectParticipantsPreviewComponent } from './project-participants-preview/project-participants-preview.component';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss']
})
export class ProjectsListComponent implements OnInit, OnDestroy {

  collection: CollectionHandler<ProjectModel>;
  searchComponent: CollectionSearchControl;

  pageReady: boolean;
  tableColumns: string[] = ['projectno', 'participants', 'projecttype', 'createdon', 'lastmaintained','_actions'];
  
  private dialogRef: MatDialogRef<any>;

  constructor(private layoutService: LayoutService, private projectService: ProjectsService, private router: Router, private dialog: MatDialog, private authService: AuthService) {}

  ngOnInit() {
    this.layoutService.setPageDetails({
      createButton: this.authService.isAllowed('projects.methods.create') ? { label: 'New Project', callback: () => this.router.navigate(['/', 'sales', 'projects', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for projects'
      }
    });

    if (!this.authService.isAllowed('orders.methods.read')) {
      this.tableColumns = this.tableColumns.filter((item)=> item !== '_actions');
    }
    if (!this.authService.isAllowed('projects.properties.participants.read')) {
      this.tableColumns = this.tableColumns.filter((item)=> item !== 'participants');
    }

    this.collection = this.projectService.getCollectionHandler();

    setTimeout(() => {
      this.searchComponent = this.layoutService.searchComponent;
      this.pageReady = true;
    });
  }

  updatePageTitle() {
    if (this.collection.getSearch()) {
      this.layoutService.setPageTitle(`Your search results for: '${this.collection.getSearch()}'`);
    } else {
      this.layoutService.setPageTitle('Projects');
    }
  }

  goToItem(event, id: string) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
          window.open('/sales/projects/' + id, '_blank');
      } else {
        this.router.navigate(['sales', 'projects', id], {});
      }
    }
  }

  showItemsPreviewModal(project:ProjectModel){
    this.dialogRef = this.dialog.open(ProjectItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      width: '800px',
      panelClass: 'full-width-content',
      data: { project: project }
    });
  }

  showParticipantsPreviewModal(project:ProjectModel){
    this.dialogRef = this.dialog.open(ProjectParticipantsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      width: '800px',
      panelClass: 'full-width-content',
      data: { project: project }
    });
  }

  ngOnDestroy() {
    if (this.searchComponent) {
      this.searchComponent.setSearch(null);
    }
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }
}
