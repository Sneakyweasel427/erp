import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ItemModel } from '../../../models';
import { ComponentDetailsService } from '../component-details.service';

@Component({
  selector: 'app-component-documents-activities',
  templateUrl: './component-documents-activities.component.html'
})
export class ComponentDocumentsActivitiesComponent implements OnInit, OnDestroy {

  item: ItemModel;
  componentDetailsSubscription: Subscription;

  constructor(private pageService: ComponentDetailsService) { }

  ngOnInit() {
    this.componentDetailsSubscription = this.pageService.componentDetails.subscribe(item => {
     this.item = item;
    });
  }

  ngOnDestroy() {
    this.componentDetailsSubscription.unsubscribe();
  }

}
