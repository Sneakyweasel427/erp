import { Component, Input, OnInit } from '@angular/core';

import { ItemModel } from '../../models';
import { ItemFormsService } from '../item-forms.service';
import { VendorModel } from '../../../vendors/models';
import { ItemVendor } from '../../models/item.model';

@Component({
  selector: 'app-item-create-basic-info-form',
  templateUrl: './item-create-basic-info-form.component.html'
})
export class ItemCreateBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ItemModel>>;
  @Input() tags: string[];

  constructor(private formsService: ItemFormsService) { }

  ngOnInit(): void {
    const vendorForm = this.formsService.getNewVendorForm();
    (this.formGroup.get('vendors') as FormArray).push(vendorForm);
  }

  get vendorsFormArray(): FormArrayTyped<ItemVendor> {
    return this.formGroup.get('vendors') as FormArrayTyped<ItemVendor>;
  }

  onVendorSelected(vendor: VendorModel) {
    (this.formGroup.get('vendors') as FormArray).controls[0].get('vendorname').setValue(vendor.vendname);
    (this.formGroup.get('vendors') as FormArray).controls[0].get('vendorid').setValue(vendor._id);
    (this.formGroup.get('vendors') as FormArray).controls[0].get('country').setValue(vendor.address.country);
  }

}
