import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { SkelethonConfig, SKELETHON_COLUMN_TYPE } from 'src/app/shared/components/skelethon/skelethon.component';
import { ItemModel } from '../../../models';
import { ItemAssetsImage } from '../../../models/item.model';
import { ComponentDetailsService } from '../component-details.service';


@Component({
  selector: 'app-component-assets',
  templateUrl: './component-assets.component.html',
  styleUrls: ['./component-assets.component.scss']
})

export class ComponentAssetsComponent implements OnInit, OnDestroy {
  item: ItemModel;
  componentDetailsSubscription: Subscription;
  itemImages: ItemAssetsImage[] = [];
  pageReady: boolean;
  skeletonConfig: SkelethonConfig;

  constructor(private pageService: ComponentDetailsService) { }

  ngOnInit() {
    this.pageReady = false;
    this.prepareSkeletons();
    this.componentDetailsSubscription = this.pageService.componentDetails.subscribe(item => {
      if (item) {
        this.item = item;
        if( this.item.assets.images.main.length) {
         this.itemImages.push(
           {
               print: true,
               share: true,
               url: this.item.assets.images.main,
               view: true
           });
       }
       this.itemImages = this.itemImages.concat(this.item.assets.images.details,this.item.assets.images.lifestyle).filter(image => image.view === true);
       this.pageReady = true;
      }
    });
  }

  ngOnDestroy() {
    this.componentDetailsSubscription.unsubscribe();
  }

  private prepareSkeletons() {
    return [
      this.skeletonConfig = {
        rowClass: ' mx-0 py-3',
        rows: Array(3).fill({
          columnClass: 'justify-content-between mx-0 px-0',
          columns: [
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-12'},
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-12'},
            {type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-12'},
          ]
        })
      }
    ];
  }

}
