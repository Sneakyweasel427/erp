import { AfterViewChecked, ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { CategoriesModel, CollectionModel, ItemModel } from '../../models';

@Component({
  selector: 'app-item-classification-form',
  templateUrl: './item-classification-form.component.html',
  styleUrls: ['./item-classification-form.component.scss']
})
export class ItemClassificationFormComponent implements OnInit, AfterViewChecked {

  @Input() formGroup: FormGroupTyped<Partial<ItemModel>>;
  @Input() collections: CollectionModel[];
  @Input() categories: CategoriesModel[];
  @Input() type: string;

  groupedCategories: CategoriesModel[];
  selectedCategory: string;

  constructor(private changeDetectorRef: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.formGroup.get('class.collection').valueChanges.subscribe(() => {
      this.checkCollections();
    });
    this.groupedCategories = this.groupCategoriesByParent(this.categories, '');
    if (this.type !== 'Component') {
      this.type = 'Item';
    }
  }

  ngAfterViewChecked() {
    if (!this.groupedCategories.length) {
      this.groupedCategories = this.groupCategoriesByParent(this.categories, '');
      this.changeDetectorRef.detectChanges();
    }
  }

  groupCategoriesByParent(items, parent) {
    const groupedItems = [];
    items.forEach((item, index) => {
      if (items[index].parent === parent) {
        items[index].children = this.groupCategoriesByParent(items, items[index]._id);
        groupedItems.push(items[index]);
      }
    });
    return groupedItems;
  }

  checkCollections() {
    (this.formGroup.get('class.collection').value as Array<string>).forEach((collection: string, index: number) => {
      const found = this.collections.find((c) => collection.toLowerCase() === c.name.toLowerCase());
      const alreadyApplied = (this.formGroup.get('class.collection').value as Array<string>).filter((value: string) => value === collection);
      if (!found || alreadyApplied.length > 1) {
        (this.formGroup.get('class.collection').value as Array<string>).splice(index, 1);
      }
    });
  }

  onCategoryChange(value) {
    if (value) {
      const currentNavigation: string[] = (this.formGroup.get('class.navigation').value as Array<string>);
      const alreadyApplied = currentNavigation.find((n) => n === value);
      const oldCategoryIndex = currentNavigation.findIndex((n) => n === this.selectedCategory);
      currentNavigation.splice(oldCategoryIndex, 1);
      if (!alreadyApplied) {
        currentNavigation.push(value);
        this.formGroup.get('class.navigation').setValue(currentNavigation);
      }
      this.selectedCategory = value;

    }
  }

}
