import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { SharedValidators } from 'src/app/shared/shared.validators';
import { ItemModel, ItemPrice, ItemVendorSplit, ItemVendor, Constraint } from '../models/item.model';

@Injectable({
  providedIn: 'root'
})
export class ItemFormsService {

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {
    return this.fb.group({
      _id: ['', [Validators.required, Validators.minLength(2), this.sharedValidators.validateId('^[a-zA-Z\s0-9]+$')]],
      attributes: this.fb.group({}),
      desc: ['', Validators.required],
      descspec: [''],
      defaultprice: [0, [ Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
      settings: this.fb.group({
        allowbo: [false],
        askmgmt: [false],
        exclusive: [false],
        ook: [false],
        sellable: [false],
        stocking: [false],
        website: [false]
      }),
      class: this.fb.group({
        category: ['', [Validators.required]],
        collection: [[]],
        navigation: [[]]
      }),
      price: this.fb.array([]) as FormArrayTyped<Partial<ItemPrice>>,
      purchasing: this.fb.group({
        usereordermodel: [false],
        interval: [0, [this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
        slevel: [0, [this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
      }),
      royalties: this.fb.group({
        commission: [0, [Validators.required, this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
        vendors: this.fb.array([], this.sharedValidators.validateSalesReps)
      }),
      vendors: this.fb.array([]),
      ecomm: this.fb.group({
        ecommid: [[]],
        pricing: this.fb.group({
          map: [0],
          msro: [0],
        }),
      }),
      tags: [[]],
      notes: [''],
      keywords: [[]],
      type: [''],
      constraints: this.fb.array([]) as FormArrayTyped<Partial<Constraint>>
    }) as FormGroupTyped<Partial<ItemModel>>;
  }

  extractFormControls(controls: string[]) {
    const partialForm = this.fb.group({});
    const fullForm = this.getForm();

    controls.forEach((ctrl) => {
      partialForm.addControl(ctrl, fullForm.get(ctrl));
    });

    return partialForm;
  }

  getItemTypeForm() {
    return this.fb.group({
      type: ['', Validators.required]
    });
  }

  getItemCreateForm() {
    return this.extractFormControls(['vendors', 'desc', 'descspec', 'defaultprice', 'settings', 'tags', 'notes', 'class', 'keywords', 'attributes']);
  }

  getComponentCreateForm() {
    return this.extractFormControls(['_id', 'vendors', 'desc', 'descspec', 'settings', 'tags', 'notes', 'class', 'keywords', 'type', 'attributes']);
  }

  getItemBasicInfoForm() {
    return this.extractFormControls(['desc', 'descspec', 'settings', 'tags', 'notes']);
  }

  getItemClassificationForm() {
    return this.extractFormControls(['class', 'keywords']);
  }

  getNewRoyaltiesVendorForm(): FormGroupTyped<Partial<ItemVendorSplit>> {
    return this.fb.group({
      vendorid: ['', Validators.required],
      percentage: [0, Validators.required],
    });
  }

  getRoyaltiesForm() {
    return this.extractFormControls(['royalties']);
  }

  getVendorsForm() {
    return this.extractFormControls(['vendors']);
  }

  getPurchasingForm() {
    return this.extractFormControls(['purchasing']);
  }

  getNewVendorForm() {
    return this.fb.group({
      vendorid: ['', Validators.required],
      vendorname: ['', Validators.required],
      venditemno: [''],
      country: [''],
      cost: [0, [Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
      mrcost: [0],
      leadtime: [0, Validators.required],
      moq: [0, Validators.required],
      avgcost: [0],
      factor: [1],
      uom: ['each'],
    }) as FormGroupTyped<ItemVendor>;
  }

  getNewPriceForm(): FormGroupTyped<ItemPrice> {
    return this.fb.group({
      factor: [1, Validators.required],
      price: [0, [Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
      pricelist: ['', Validators.required],
      uom: ['each', Validators.required],
    }) as FormGroupTyped<ItemPrice>;
  }

  getEcommSettingsForm(){
    return this.extractFormControls(['ecomm']);
  }

  getConstraintForm(): FormGroupTyped<Constraint> {
    return this.fb.group({
      classCategory: ['', Validators.required],
      query: ['', Validators.required]
    }) as FormGroupTyped<Constraint>;
  }
}
