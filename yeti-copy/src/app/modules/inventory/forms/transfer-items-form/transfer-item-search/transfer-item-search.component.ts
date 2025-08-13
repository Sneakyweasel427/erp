import { Component, ElementRef, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { ItemLocationModel, ItemModel } from '../../../models';
import { DialogComponent } from '../../../../../shared/components/dialog/dialog.component';
import { TransferItemModel } from '../../../models/transfer.model';
import { CollectionHandler } from '../../../../../core/models/collection-handler.model';
import { ItemsService } from '../../../services';
import { TransferFormsService } from '../../transfer-forms.service';
import { ItemInventoryModalComponent } from '../../../components/item-inventory/item-inventory-modal.component';

@Component({
  selector: 'app-transfer-item-search',
  templateUrl: './transfer-item-search.component.html',
  styleUrls: ['./transfer-item-search.component.scss']
})
export class TransferItemSearchComponent implements OnInit {

  @Input() itemLocations: ItemLocationModel[];

  @Output() addItem = new EventEmitter<any>();
  @Output() itemSelected = new EventEmitter();

  filteredItemLocations: ItemLocationModel[] = [];

  searching = false;
  searchForm: FormGroup;
  searchResults: ItemModel[];
  searchResultsDialog: MatDialogRef<DialogComponent>;

  selected: ItemModel;
  editForm: FormGroupTyped<Partial<TransferItemModel>>;

  constructor(private fb: UntypedFormBuilder, private itemsService: ItemsService, private dialog: MatDialog,
              private transferFormsService: TransferFormsService, private elementRef: ElementRef) { }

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
            header: 'Add Transfer Item',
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
    this.editForm = this.transferFormsService.getLineItemForm();
    this.filterFromLocs(selected);
    this.editForm.patchValue({
      itemno: selected._id,
      description: selected.fullname,
      qtytransfer: 1,
      qtyreceived: 0,
      fromloc: this.filteredItemLocations[0]?._id ? this.filteredItemLocations[0]._id : '',
      toloc: ''
    });
    const selectedInventory = this.selected.inventory.find((loc) => loc.location === this.filteredItemLocations[0]._id);
    this.editForm.get('qtytransfer').addValidators([Validators.max(selectedInventory.qtyoh - selectedInventory.qtyso - selectedInventory.qtypk)]);
    setTimeout(() => this.elementRef.nativeElement.querySelector('#qtyInput').focus());
  }

  setQtyTransferMax(location) {
    const loc = this.selected.inventory.find((a) => a.location === location);
    this.editForm.get('qtytransfer').setValidators([Validators.required, Validators.min(1), Validators.max(loc.qtyoh - loc.qtyso - loc.qtypk)]);
    this.editForm.get('qtytransfer').markAsTouched();
    this.editForm.get('qtytransfer').updateValueAndValidity();
  }

  filterFromLocs(item: ItemModel) {
    this.filteredItemLocations = [];
    item.inventory.forEach((location) => {
      if (location.qtyoh - location.qtyso > 0) {
        const loc = this.itemLocations.find((a) => a._id === location.location);
        this.filteredItemLocations.push(loc);
      }
    });
  }

  checkFromTo() {
    if (this.editForm.get('fromloc').value === this.editForm.get('toloc').value){
      return this.editForm.get('toloc').setErrors({INVALID_TRANSFER_LOCATION: true});
    } else {
      this.editForm.get('toloc').setErrors({INVALID_TRANSFER_LOCATION: false});
      this.editForm.get('toloc').updateValueAndValidity();
    }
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
