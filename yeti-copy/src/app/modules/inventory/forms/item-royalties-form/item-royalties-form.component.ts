import { Component, Input, OnInit } from '@angular/core';

import { ItemModel } from '../../models';
import { ItemVendorSplit } from '../../models/item.model';
import { ItemFormsService } from '../item-forms.service';

@Component({
  selector: 'app-item-royalties-form',
  templateUrl: './item-royalties-form.component.html'
})
export class ItemRoyaltiesFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ItemModel>>;

  constructor(private formsService: ItemFormsService) { }

  ngOnInit(): void {
  }

  get vendors() {
    return this.formGroup.get('royalties.vendors') as FormArray;
  }

  addVendor(vendor) {
    const newVendorForm = this.formsService.getNewRoyaltiesVendorForm();
    newVendorForm.patchValue({
      vendorid: vendor.id,
      percentage: 0
    });
    (this.formGroup.get('royalties.vendors') as FormArrayTyped<ItemVendorSplit>).push(newVendorForm);
    this.formGroup.updateValueAndValidity();
  }

  removeVendor(index) {
    (this.formGroup.get('royalties.vendors') as FormArrayTyped<ItemVendorSplit>).removeAt(index);
    this.formGroup.updateValueAndValidity();
  }

}
