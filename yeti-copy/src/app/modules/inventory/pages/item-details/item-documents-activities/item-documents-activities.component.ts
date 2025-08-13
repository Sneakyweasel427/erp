import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ItemModel } from '../../../models';
import { ItemDetailsService } from '../item-details.service';

@Component({
  selector: 'app-item-documents-activities',
  templateUrl: './item-documents-activities.component.html'
})
export class ItemDocumentsActivitiesComponent implements OnInit, OnDestroy {

  item: ItemModel;
  itemDetailsSubscription: Subscription;

  constructor(private pageService: ItemDetailsService) { }

  ngOnInit() {
    this.itemDetailsSubscription = this.pageService.itemDetails.subscribe(item => {
     this.item = item;
    });
  }

  ngOnDestroy() {
    this.itemDetailsSubscription.unsubscribe();
  }

}
