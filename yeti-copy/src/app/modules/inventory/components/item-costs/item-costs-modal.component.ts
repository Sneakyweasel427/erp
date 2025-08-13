import { Component, OnInit, Inject } from '@angular/core';
import { ItemModel } from '../../models/item.model';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AuthService } from 'src/app/core/services';

@Component({
  selector: 'app-item-costs',
  templateUrl: './item-costs-modal.component.html',
  styleUrls: ['./item-costs-modal.component.scss']
})
export class ItemCostsModalComponent implements OnInit {

  vendorsListColumns:string[] = ['vendorid','vendorname','country','cost','mrcost','avgcost'];

constructor(
    private dialogRef: MatDialogRef<ItemCostsModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ItemModel,
    private authService: AuthService) { }

  ngOnInit() {

    if (!this.authService.isAllowed('items.properties.vendors.vendorid.read')) {
      this.vendorsListColumns = this.vendorsListColumns.filter((item)=> item !== 'vendorid');
    }
    if (!this.authService.isAllowed('items.properties.vendors.vendorname.read')) {
      this.vendorsListColumns = this.vendorsListColumns.filter((item)=> item !== 'vendorname');
    }
    if (!this.authService.isAllowed('items.properties.vendors.country.read')) {
      this.vendorsListColumns = this.vendorsListColumns.filter((item)=> item !== 'country');
    }
    if (!this.authService.isAllowed('items.properties.vendors.cost.read')) {
      this.vendorsListColumns = this.vendorsListColumns.filter((item)=> item !== 'cost');
    }
    if (!this.authService.isAllowed('items.properties.vendors.mrcost.read')) {
      this.vendorsListColumns = this.vendorsListColumns.filter((item)=> item !== 'mrcost');
    }
    if (!this.authService.isAllowed('items.properties.vendors.avgcost.read')) {
      this.vendorsListColumns = this.vendorsListColumns.filter((item)=> item !== 'avgcost');
    }
  }

  close() {
    this.dialogRef.close();
}

}
