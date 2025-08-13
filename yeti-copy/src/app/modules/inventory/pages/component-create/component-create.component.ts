import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, merge, Subscription, tap } from 'rxjs';

import { CategoriesModel, CollectionModel, ItemModel } from '../../models';
import { CategoriesService, CollectionsService, ColorsService, FinishesService, ItemsService, MaterialsService } from '../../services';
import { ItemFormsService } from '../../forms/item-forms.service';
import { LayoutService } from '../../../../layout/layout.service';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';

interface Attribute {
  field: string;
  input: {
    type: string;
    placeholder: string;
    default: string;
    label: string;
    name: string;
    validators: {}
  };
  validation: {
    type: string;
  };
  viewAs: {
    type: string;
  };
}

@Component({
  selector: 'app-component-create',
  templateUrl: './component-create.component.html',
  styleUrls: ['./component-create.component.scss']
})
export class PageComponentCreateComponent implements OnInit {

  loading: boolean;
  saving: boolean;
  searching: boolean;

  categories: CategoriesModel[] = [];
  tags: string[];
  collections: CollectionModel[];
  customAttributes: any[];

  formComponentCreate: FormGroupTyped<Partial<ItemModel>>;
  formsChanged: boolean;
  formsChangedSub: Subscription;

  constructor(private categoriesService: CategoriesService, private collectionsService: CollectionsService, private colorsService: ColorsService,
              private finishesService: FinishesService, private materialsService: MaterialsService, private itemsService: ItemsService,
              private itemFormService: ItemFormsService, private router: Router, public dialog: MatDialog,
              private snackBar: MatSnackBar, private layoutService: LayoutService) { }

  ngOnInit() {
    this.loading = true;
    this.layoutService.setPageDetails({
      pageTitle: 'New Component'
    });

    this.formComponentCreate = this.itemFormService.getComponentCreateForm();
    this.formComponentCreate.get('type').setValue('COMPONENT');
    this.formsChangedSub = merge(
      this.formComponentCreate.valueChanges,
    ).subscribe(() => {
      this.formsChanged = true;
    });

    this.fetchFormsRequiredData().then(() => {
      this.categories = this.categories.filter((category) => category.type === 'COMPONENT');
      this.prepareAttributesForms();
      this.loading = false;
    });
  }

  fetchFormsRequiredData() {
    return forkJoin([
      this.categoriesService.getCategories().pipe(tap((categories) => this.categories = categories)),
      this.collectionsService.getCollections().pipe(tap((collections) => this.collections = collections)),
      this.itemsService.getTags().pipe(tap((tags) => this.tags = tags)),
      this.itemsService.getCustomAttributes().pipe(tap((attributes) => this.customAttributes = attributes))
    ]).toPromise().catch((res: any) => {
      const snackBarRef = this.snackBar.open(res.error?.message || 'There was an error', 'Retry', {panelClass: ['bg-accent-600', 'text-white']});
      snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
    });
  }

  onVendorSelected(e) {
    const vendorForm = this.itemFormService.getNewVendorForm();
    vendorForm.patchValue(e);
  }

  prepareAttributesForms() {
    this.customAttributes.forEach((attr) => {
      (this.formComponentCreate.get('attributes') as UntypedFormGroup).addControl(attr._id, new UntypedFormGroup({}));
      Object.values(attr.attributes).forEach((a: Attribute) => {
        (this.formComponentCreate.get('attributes').get(attr._id) as UntypedFormGroup).addControl(a.input.name, new UntypedFormControl(
            a.viewAs.type === 'boolean' ? false :
              a.viewAs.type === 'toggle' ? false :
                a.viewAs.type === 'select' ? [] :
                  a.viewAs.type === 'number' ? 0 : ''
          )
        );
      });
    });
  }

  cancelCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
        panelClass: 'dialog-size-auto',
        data: {
          content: '<span class="fs-18">Are you sure you want to cancel?</span>',
          panelClass: 'dialog-size-small',
          buttons: [
            {text: 'No', cssClass: 'bg-primary-100', role: 'cancel'},
            {text: 'Yes', cssClass: 'accent', handler: () => {this.router.navigate(['inventory/components/list']); }}
          ]
        }
      });
    } else {
      this.router.navigate(['inventory/components/list']);
    }
  }

  handleSave() {
    if (this.formComponentCreate.invalid) {
      this.formComponentCreate.markAllAsTouched();
      return;
    }
    this.saving = true;

    if (!(this.formComponentCreate.get('vendors') as FormArray).controls[0].get('vendorid').value) {
      (this.formComponentCreate.get('vendors') as FormArray).controls.splice(0, 1);
    }

    const item = new ItemModel();
    item.hydrate(this.formComponentCreate.value);
    this.itemsService.create(item).toPromise().then((newItem: ItemModel) => {
      setTimeout(() => {
        this.router.navigate([`inventory/components/${newItem._id}`], {}).then(() => {
          this.saving = false;
        });
      });
    }).catch((res: any) => {
      this.saving = false;
      this.snackBar.open(res.error?.message ? res.error.message : 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    });
  }

}
