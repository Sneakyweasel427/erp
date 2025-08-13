import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormBuilder } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import { ItemLocationModel, ItemModel } from '../../../inventory/models';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { RequisitionFormsService } from '../../forms/requisition-forms.service';
import { ItemsService } from '../../../inventory/services';
import { RequisitionItem } from '../../models/requisition.model';

@Component({
  selector: 'app-requisition-items-search',
  templateUrl: './requisition-items-search.component.html',
  styleUrls: ['./requisition-items-search.component.scss']
})
export class RequisitionItemsSearchComponent implements OnInit {

  @Input() itemLocations: ItemLocationModel[];

  @Output() addItem = new EventEmitter<any>();
  @Output() itemSelected = new EventEmitter();

  searching = false;
  searchForm: FormGroup;
  searchResults: ItemModel[];
  searchResultsDialog: MatDialogRef<DialogComponent>;

  selected: ItemModel;
  showCommentsInput: boolean;
  editForm: FormGroupTyped<Partial<RequisitionItem>>;

  constructor(private requisitionFormService: RequisitionFormsService, private itemsService: ItemsService,
              public dialog: MatDialog, private formBuilder: UntypedFormBuilder) { }

  ngOnInit() {
    this.searchForm = this.formBuilder.group({
      search: ['']
    });
  }

  onSearch(searchResultsTpl) {
    this.searching = true;

    const collection = this.itemsService.getCollectionHandler();

    collection.setFilter('defaultvendor ne \'\'').setSearch(this.searchForm.get('search').value).setLimit(100).request().then((results: any) => {
      this.searchResults = results;
      if (results.length === 1) {
        this.onSearchResultSelect(results[0]);
      } else {
        this.searchResultsDialog = this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Add New Item',
            subheader: 'Search results for ' + this.searchForm.value.search,
            content: searchResultsTpl
          }
        });
      }
    }).finally(() => this.searching = false);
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
    this.editForm = this.requisitionFormService.getReqItemForm();
    this.editForm.patchValue({
      itemno: selected._id,
      qtyorder: 1,
      description: selected.fullname,
      unitcost: selected.price[0].price,
      vendno: selected.vendors[0]?.vendorid ? selected.vendors[0].vendorid : '',
      vendor: selected.vendors[0]?.vendorname ? selected.vendors[0].vendorname : '',
      location: selected.inventory.length > 0 ? selected.inventory[0].location : '',
      uom: selected.price[0].uom ? selected.price[0].uom : ''
    });
  }

  submitSelected() {
    this.editForm.markAllAsTouched();
    if (this.editForm.invalid) { return; }
    this.addItem.emit({ edits: this.editForm.value });
    this.showSearchForm();
  }

  showSearchForm() {
    this.searchForm.get('search').setValue(null);
    this.selected = null;
    this.editForm = null;
    this.itemSelected.emit(false);
  }
}
