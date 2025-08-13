import { Component, ElementRef, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { AdjustmentItemModel } from '../../../models/adjustment.model';
import { ItemLocationModel, ItemModel } from '../../../models';
import { DialogComponent } from '../../../../../shared/components/dialog/dialog.component';
import { AdjustmentFormsService } from '../../adjustment-forms.service';
import { ItemsService } from '../../../services';
import { ItemInventoryModalComponent } from '../../../components/item-inventory/item-inventory-modal.component';
import { CollectionHandler } from '../../../../../core/models/collection-handler.model';

@Component({
  selector: 'app-adjustment-item-search',
  templateUrl: './adjustment-item-search.component.html',
  styleUrls: ['./adjustment-item-search.component.scss']
})
export class AdjustmentItemSearchComponent implements OnInit {

  @Input() itemLocations: ItemLocationModel[];

  @Output() addItem = new EventEmitter<any>();
  @Output() itemSelected = new EventEmitter();

  filteredItemLocations: any[] = [];

  searching = false;
  searchForm: FormGroup;
  searchResults: ItemModel[];
  searchResultsDialog: MatDialogRef<DialogComponent>;

  selected: ItemModel;
  editForm: FormGroupTyped<Partial<AdjustmentItemModel>>;

  constructor(private fb: UntypedFormBuilder, private itemsService: ItemsService, private dialog: MatDialog,
              private adjustmentFormsService: AdjustmentFormsService, private elementRef: ElementRef) { }

  ngOnInit() {
    this.searchForm = this.fb.group({
      search: ['']
    });
  }

  onSearch(searchResultsTpl) {
    this.searching = true;

    let collection: CollectionHandler<ItemModel>;
    collection = this.itemsService.getCollectionHandler();

    collection.setSearch(this.searchForm.value.search).setLimit(100).setFilter('qtyavailable gt 0').setSort('-qtyavailable').request().then((results: any) => {
      this.searchResults = results;
      if (results.length === 1) {
        this.onSearchResultSelect(results[0]);
      } else {
        this.searchResultsDialog = this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Add Adjustment Item',
            subheader: 'Search results for ' + this.searchForm.value.search,
            content: searchResultsTpl
          }
        });
      }
    }).finally(() => this.searching = false);
  }

  openItemInventoryModal(id: string): void {
    this.dialog.open(ItemInventoryModalComponent, {
      disableClose: true,
      autoFocus: false,
      data: id
    });
  }

  onSearchResultSelect(selected: ItemModel) {
    this.selected = selected;
    if (this.searchResultsDialog) {
      this.searchResultsDialog.close();
    }
    this.onItemSelect(selected as ItemModel);
    this.itemSelected.emit(true);
  }

  private onItemSelect(selected: ItemModel) {
    this.editForm = this.adjustmentFormsService.getLineItemForm();
    this.filterLocations(selected);
    this.editForm.patchValue({
      itemno: selected._id,
      description: selected.fullname,
      unitcost: selected.price[0].price,
      location: selected.inventory[0].location,
      uom: selected.price[0].uom
    });
    this.setQtyAdjMax();
    setTimeout(() => this.elementRef.nativeElement.querySelector('#qtyInput').focus());
  }

  setQtyAdjMax() {
    if (this.editForm.get('adjtype').value === 'decrease') {
      let loc = this.filteredItemLocations.find((location) => location.location === this.editForm.get('location').value);

      if (!loc) {
        this.editForm.get('location').setValue(this.filteredItemLocations[0].location);
        loc = this.filteredItemLocations[0];
      }

      this.editForm.get('qtyadjusted').setValidators([Validators.required, Validators.min(1), Validators.max(loc.qtyoh - loc.qtyso - loc.qtypk)]);
      this.editForm.get('qtyadjusted').markAsTouched();
      this.editForm.get('qtyadjusted').updateValueAndValidity();
    } else {
      this.editForm.get('qtyadjusted').setValidators([Validators.required, Validators.min(1)]);
      this.editForm.get('qtyadjusted').markAsTouched();
      this.editForm.get('qtyadjusted').updateValueAndValidity();
    }
  }

  filterLocations(item: ItemModel) {
    this.filteredItemLocations = [];
    item.inventory.forEach((location) => {
      if (location.qtyoh - location.qtyso - location.qtypk > 0) {
        this.filteredItemLocations.push(location);
      }
    });
  }

  submitSelected() {
    this.editForm.markAllAsTouched();
    if (this.editForm.invalid) { return; }
    this.addItem.emit({ selected: this.selected, edits: this.editForm.value });
    this.showSearchForm();
  }

  showSearchForm() {
    setTimeout((  ) => this.elementRef.nativeElement.querySelector('#searchInput').focus());
    this.searchForm.get('search').setValue(null);
    this.selected = null;
    this.editForm = null;
    this.itemSelected.emit(false);
  }

}
