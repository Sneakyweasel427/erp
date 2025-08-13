import { HttpClient } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-item-gallery',
  templateUrl: './item-gallery.component.html',
  styleUrls: ['./item-gallery.component.scss']
})
export class ItemGalleryComponent implements OnInit {

  images: any[];

  constructor( 
    private dialogRef: MatDialogRef<ItemGalleryComponent>,
    @Inject(MAT_DIALOG_DATA) public data,
    private http: HttpClient
    ) { }

  ngOnInit(): void {
    this.images = this.data.images.map(img => img.url.slice(0, -1));
  }

  close() {
    this.dialogRef.close();
  }

  downloadAsset(item, urlImage){
    this.http.get(urlImage, { responseType: 'arraybuffer' }).subscribe(val => {
      var blob = new Blob([val], {type: 'arraybuffer'});
      var link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = item + '.jpg';
      link.click();
      });
  }

  
}
