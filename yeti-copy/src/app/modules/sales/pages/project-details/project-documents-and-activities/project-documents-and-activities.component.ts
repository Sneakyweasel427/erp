import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { OrdersService } from '../../../services';
import { ProjectDetailsService } from '../project-details.service';

@Component({
  selector: 'app-project-documents-and-activities',
  templateUrl: './project-documents-and-activities.component.html'
})
export class ProjectDocumentsAndActivitiesComponent implements OnInit, OnDestroy {

  references: string[];
  createWithRefs: string[];
  projectDetailsSubscription: Subscription;

  constructor(private pageService: ProjectDetailsService, private ordersService: OrdersService) { }

  ngOnInit() {
    this.projectDetailsSubscription = this.pageService.projectDetails.subscribe(project => {
      if (project) {
        this.references = [project._id];
        this.createWithRefs = [project._id];
        this.ordersService.getCollectionHandler().filter('project.projectno eq ' + project._id).then((res) => {
          if (res.length) {
            res.forEach((order) => {
              this.createWithRefs.push(order._id);
            });
          }
        });
      }
    });
  }

  ngOnDestroy() {
    this.projectDetailsSubscription.unsubscribe();
  }

}
