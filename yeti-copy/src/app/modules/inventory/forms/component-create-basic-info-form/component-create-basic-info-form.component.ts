import {Component, Input, OnInit} from '@angular/core';
import {ItemModel} from '../../models';
import {ItemFormsService} from '../item-forms.service';
import {ItemVendor} from '../../models/item.model';
import {VendorModel} from '../../../vendors/models';

@Component({
  selector: 'app-component-create-basic-info-form',
  templateUrl: './component-create-basic-info-form.component.html'
})
export class ComponentCreateBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ItemModel>>;
  @Input() tags: string[];

  type: 'component' | 'specification' = 'component';

  constructor(private formsService: ItemFormsService) { }

  ngOnInit(): void {
    const vendorForm = this.formsService.getNewVendorForm();
    (this.formGroup.get('vendors') as FormArray).push(vendorForm);
    this.formGroup.get('_id').valueChanges.subscribe((value: string) => {
      this.formGroup.get('_id').setValue(value.toUpperCase(), {emitEvent: false});
    });
  }

  onTypeChange(e) {
    this.type = e.value;
    (this.formGroup.get('vendors') as FormArray).controls[0].get('vendorname').setValue('');
    (this.formGroup.get('vendors') as FormArray).controls[0].get('vendorid').setValue('');
    (this.formGroup.get('vendors') as FormArray).controls[0].get('country').setValue('');
    this.formGroup.get('settings.exclusive').setValue(false);
    this.formGroup.get('settings.stocking').setValue(false);
    this.formGroup.get('settings.allowbo').setValue(false);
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
