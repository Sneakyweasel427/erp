import { Component, OnInit, ChangeDetectorRef, AfterContentChecked } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { forkJoin, lastValueFrom, merge, Subscription, tap } from 'rxjs';

import { ItemsService, CategoriesService, CollectionsService } from '../../services';
import { ItemModel, CategoriesModel, CollectionModel } from '../../models';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { ItemFormsService } from '../../forms/item-forms.service';
import { LayoutService } from '../../../../layout/layout.service';
import { ItemCookbookBuildResponse } from '../../models/item-cookbook.model';
import { CookbooksService } from '../../services/cookbook.service';


@Component({
  selector: 'app-item-create',
  templateUrl: './item-create.component.html',
  styleUrls: ['./item-create.component.scss']
})
export class PageItemCreateComponent implements OnInit, AfterContentChecked {

  loading: boolean;
  saving: boolean;
  searching: boolean;

  categories: CategoriesModel[] = [];
  tags: string[];
  collections: CollectionModel[];
  customAttributes: any[];
  builderResponse: ItemCookbookBuildResponse;

  formItemCreate: FormGroupTyped<Partial<ItemModel>>;
  formItemType: FormGroup;
  formsChanged: boolean;
  formsChangedSub: Subscription;

  constructor(private categoriesService: CategoriesService, private collectionsService: CollectionsService, private itemsService: ItemsService,
              private itemFormService: ItemFormsService, private router: Router, public dialog: MatDialog, private snackBar: MatSnackBar, 
              private layoutService: LayoutService, private changeDetector: ChangeDetectorRef, private cookbookService: CookbooksService) { }

  ngOnInit() {
    this.loading = true;
    this.layoutService.setPageDetails({
      pageTitle: 'New Item'
    });

    this.formItemCreate = this.itemFormService.getItemCreateForm();
    this.formItemType = this.itemFormService.getItemTypeForm();

    this.formsChangedSub = merge(
      this.formItemCreate.valueChanges,
    ).subscribe(() => {
      this.formsChanged = true;
    });

    this.fetchFormsRequiredData().then(() => {
      this.loading = false;
    });
  }

  ngAfterContentChecked() : void {
    this.changeDetector.detectChanges();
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

  onBuilderChange(e: ItemCookbookBuildResponse) {
    this.builderResponse = e;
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
            {text: 'Yes', cssClass: 'accent', handler: () => {this.router.navigate(['inventory/items/list']); }}
          ]
        }
      });
    } else {
      this.router.navigate(['inventory/items/list']);
    }
  }

  handleSave() {
    if (this.formItemType.value.type === 'inventory') {
      if (this.formItemCreate.invalid) { this.formItemCreate.markAllAsTouched(); return; }
      this.createInventoryItem();
    }
    
    if (this.formItemType.value.type === 'mto') {
      if (!this.builderResponse?.cookbook) { return; }
      this.createMtoItem();
    }
  }

  private createInventoryItem() {
    this.saving = true;

    const item = new ItemModel();
    item.type = 'GENERIC';
    item.hydrate(this.formItemCreate.value);

    lastValueFrom(this.itemsService.create(item)).then((newItem: ItemModel) => {
      setTimeout(() => {
        this.router.navigate([`inventory/items/${newItem._id}`], {}).then(() => {
          this.saving = false;
        });
      });
    }).catch((res: any) => {
      this.saving = false;
      this.snackBar.open(res.error?.message ? res.error.message : 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    });
  }

  private createMtoItem() {
    this.saving = true;

    lastValueFrom(this.cookbookService.buildCookbook(this.builderResponse.cookbook, true, true)).then((response: ItemCookbookBuildResponse) => {
      if (response.item) {
        setTimeout(() => {
          this.router.navigate([`inventory/items/${response.item?._id}`], {}).then(() => {
            this.saving = false;
          });
        });
      } else {
        this.saving = false;
        this.snackBar.open('There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
      }
    }).catch((res: any) => {
      this.saving = false;
      this.snackBar.open(res.error?.message ? res.error.message : 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    })
  }
}
