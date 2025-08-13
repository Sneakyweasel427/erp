import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import { Router } from '@angular/router';
import {ItemModel} from '../../models';
import {ItemsService} from '../../services';

interface DialogData {
  item: string | ItemModel
}

@Component({
  selector: 'app-item-images-lightbox',
  templateUrl: './item-images-lightbox.component.html',
  styleUrls: ['./item-images-lightbox.component.scss']
})
export class ItemImagesLightboxComponent implements OnInit {

  loading = true;
  selectedIndex = 0;

  item: ItemModel;
  itemImages: string[];


  constructor(
    private dialogRef: MatDialogRef<ItemImagesLightboxComponent>,
    private itemsService: ItemsService,   private router: Router,
    @Inject(MAT_DIALOG_DATA) public data: DialogData) {}

  ngOnInit() {

    if (this.data.item instanceof ItemModel) {
      this.item = this.data.item;
      this.itemImages = this.getItemImages();
      this.loading = false;
    } else {
      this.itemsService.getItem(this.data.item).subscribe((response: ItemModel) => {
        this.item = response;
        this.itemImages = this.getItemImages();
        this.loading = false;
      });
    }
  }

  getItemImages() {
    let itemImages = [];
    if (this.item.assets?.images?.main) {
      itemImages.push([this.item.assets.images.main]);
    }
    if (this.item.assets?.images?.details?.length) {
      const images = this.item.assets.images.details.map((img) => {
        return img.url;
      });
      
      images.forEach((image) => {
        itemImages.push(image);
      })
    }
    if (this.item.assets?.images?.lifestyle?.length) {
      const lifestyle = this.item.assets.images.lifestyle.map((img) => {
        return img.url;
      });
      lifestyle.forEach((image) => {
        itemImages.push(image);
      })
    }
    return itemImages;
  }

  selectedNext() {
    if (this.selectedIndex < this.itemImages.length - 1) {
      this.selectedIndex++;
    }
  }

  selectedPrev() {
    if (this.selectedIndex > 0) {
      this.selectedIndex--;
    }
  }

  close() {
    this.dialogRef.close();
  }

  goToPrintPreview(template: string) {
    const url = this.router.createUrlTree(['/', 'print', 'preview'], { queryParams: { resource: 'items', identifier: this.item._id, template } });
    window.open(url.toString(), '_blank');
  }

}
