import { Component, Inject, OnInit } from '@angular/core';
import { UntypedFormBuilder } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ApiService } from 'src/app/core/services';

@Component({
  selector: 'app-item-download',
  templateUrl: './item-download.component.html',
  styleUrls: ['./item-download.component.scss']
})
export class ItemDownloadComponent implements OnInit {
  item: any;
  loading: boolean;
  itemPrintForm: FormGroup;

  constructor( private dialogRef: MatDialogRef<ItemDownloadComponent>,
    @Inject(MAT_DIALOG_DATA) public data,
    private formBuilder: UntypedFormBuilder, private api: ApiService) { }

  ngOnInit(): void {
    this.itemPrintForm = this.formBuilder.group({
        show_price: [false],
        show_msrp: [false],
        show_upc: [false]
    });
  }

  save() {
    this.loading = true;
      let options = {
          show_price: this.itemPrintForm.controls.show_price.value ? '1' : '0',
          show_msrp: this.itemPrintForm.controls.show_msrp.value ? '1' : '0',
          show_upc: this.itemPrintForm.controls.show_upc.value ? '1' : '0'
      };

      this.api.get('items/' + this.data + '/print?show_price='+options.show_price+'&show_msrp='+options.show_msrp+'&show_upc='+options.show_upc,{ responseType: 'arraybuffer' }).subscribe(val => {
        var blob = new Blob([val]);
        var link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.download = this.data + '.pdf';
        link.click();
        this.loading = false;
        this.close();
      });
    }

  close() {
    this.dialogRef.close();
  }

}
