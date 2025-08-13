import { Component, ElementRef, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { UntypedFormBuilder } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { lastValueFrom } from 'rxjs';

import { ItemCookbookModel, ItemLocationModel, ItemModel } from '../../../inventory/models';
import { LineItemModel, MiscChargeModel } from '../../models';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { OrderFormsService } from '../../forms/order-forms.service';
import { ItemsService } from '../../../inventory/services';
import { MiscChargesService } from '../../services';
import { ItemInventoryModalComponent } from '../../../inventory/components/item-inventory/item-inventory-modal.component';
import { OrderMiscModel } from '../../models/order/misc.model';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ItemBuilderModalComponent } from 'src/app/modules/inventory/components/item-builder-modal/item-builder-modal.component';

@Component({
  selector: 'app-order-items-and-miscs-search',
  templateUrl: './order-items-and-miscs-search.component.html',
  styleUrls: ['./order-items-and-miscs-search.component.scss']
})
export class OrderItemsAndMiscsSearchComponent implements OnInit {

  @Input() itemLocations: ItemLocationModel[];
  @Input() priceList: string;
  @Input() shipFrom: string;
  @Input() itemCheckup: (item: ItemModel) => Promise<void>;
  @Input() miscCheckup: (misc: MiscChargeModel) => Promise<void>;

  @Output() addItem = new EventEmitter<any>();
  @Output() addMisc = new EventEmitter<any>();
  @Output() itemSelected = new EventEmitter();

  @ViewChild('itemsSearchResultsTpl') itemsSearchResultsTpl: TemplateRef<any>;
  @ViewChild('miscsSearchResultsTpl') miscsSearchResultsTpl: TemplateRef<any>;

  searching = false;
  searchForm: FormGroup;
  searchResults: ItemModel[] | MiscChargeModel[];
  searchResultsDialog: MatDialogRef<DialogComponent>;

  type: 'item' | 'misc' = 'item';
  entity: ItemModel | MiscChargeModel;
  editForm: FormGroupTyped<Partial<LineItemModel | OrderMiscModel>>;

  constructor(private orderFormService: OrderFormsService, private itemsService: ItemsService, private miscsService: MiscChargesService,
              public dialog: MatDialog, private formBuilder: UntypedFormBuilder, private elementRef: ElementRef) { }

  ngOnInit() {
    this.searchForm = this.formBuilder.group({
      keyword: ['']
    });
  }

  onTypeChange() {
    this.searchForm.get('keyword').setValue('');
  }

  onSearchSubmit(event) {
    if (this.searching) {
      event.preventDefault();
      return;
    } else {
      this.searching = true;
    }

    let collection: CollectionHandler<ItemModel | MiscChargeModel>;
    let resultsTemplate: TemplateRef<any>;

    if (this.type === 'item') {
      collection = this.itemsService.getCollectionHandler();
      collection.addParam('resource', 'order');
      resultsTemplate = this.itemsSearchResultsTpl;
    } else if (this.type === 'misc') {
      collection = this.miscsService.getCollectionHandler();
      resultsTemplate = this.miscsSearchResultsTpl;
    }

    collection.setSearch(this.searchForm.value.keyword).setLimit(100).request().then((results: any) => {
      if (results.length === 1) {
        this.onSearchResultSelect(results[0]);
      } else {
        this.searchResults = results;
        this.searchResultsDialog = this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Add New ' + this.type[0].toUpperCase() + this.type.substr(1).toLowerCase(),
            subheader: 'Search results for ' + this.searchForm.value.keyword,
            content: resultsTemplate
          }
        });
      }
    }).finally(() => this.searching = false);
  }

  getItemPrice(item: ItemModel, pricelist: string){
    const foundPricelist = item.price.find((price: any) => price.pricelist === pricelist);

    return foundPricelist ? foundPricelist.price : item.defaultprice;
  }

  openItemInventoryModal(id: string): void {
    this.dialog.open(ItemInventoryModalComponent, {
      disableClose: true,
      autoFocus: false,
      data: id
    });
  }

  onSearchResultSelect(entity: ItemModel | MiscChargeModel) {
    if (this.type === 'item') {
      if ((entity as ItemModel).type === 'COMPONENT' || ((entity as ItemModel).cookbookid?.length > 0 && !(entity as ItemModel).settings.complete)) {
        this.openItemBuilder(entity as ItemModel);
        return;
      }
    }

    this.entity = entity;
    if (this.searchResultsDialog) {
      this.searchResultsDialog.close();
    }

    if (this.type === 'item') {
      this.onItemSelect(entity as ItemModel);
    } else if (this.type === 'misc') {
      this.onMiscSelect(entity as MiscChargeModel);
    }

    this.itemSelected.emit(true);
  }

  private onItemSelect(item: ItemModel) {
    this.editForm = this.orderFormService.getLineItemForm();
    this.editForm.patchValue({ itemno: item._id, description: item.fullname, unitprice: this.getItemPrice(item, this.priceList), qtyorder: 1, location: this.shipFrom, pricelist: this.priceList });
    setTimeout(() => this.elementRef.nativeElement.querySelector('#qtyInput')?.focus());
  }

  private onMiscSelect(miscCharge: MiscChargeModel) {
    this.editForm = this.orderFormService.getOrderMiscForm();
    this.editForm.patchValue({ miscno: miscCharge._id, type: miscCharge.type, value: miscCharge.value, description: miscCharge.description, qty: miscCharge.qty});
  }

  onEditFormSubmit() {
    this.editForm.markAllAsTouched();
    if (this.editForm.invalid) { return; }

    if (this.type === 'item') {
      this.checkItem(this.entity as ItemModel).then(() => {
        this.addItem.emit({ selected: this.entity, edits: this.editForm.value });
        this.showFirstStep();
      }, () => null).catch(e => console.error('Item Check Error', e));
    } else if (this.type === 'misc') {
      this.checkMisc(this.entity as MiscChargeModel).then(() => {
        this.addMisc.emit({ selected: this.entity, edits: this.editForm.value });
        this.showFirstStep();
      }, () => null).catch(e => console.error('Misc Check Error', e));
    }
  }

  private checkItem(item: ItemModel) {
    return (this.itemCheckup) ? this.itemCheckup(item) : Promise.resolve();
  }

  private checkMisc(misc: MiscChargeModel) {
    return (this.miscCheckup) ? this.miscCheckup(misc) : Promise.resolve();
  }

  showFirstStep() {
    setTimeout(() => this.elementRef.nativeElement.querySelector('#searchInput')?.focus());
    this.searchForm.get('keyword').setValue(null);
    this.entity = null;
    this.editForm = null;
    this.itemSelected.emit(false);
  }

  openItemBuilder(startFrom: ItemModel | ItemCookbookModel | undefined) {
    const builderDialog = this.dialog.open(ItemBuilderModalComponent, {
      panelClass: ['dialog-size-large', 'full-width-content'],
      disableClose: true,
      data: { startFrom, pricelist: this.priceList }
    });

    lastValueFrom(builderDialog.afterClosed()).then((item?: ItemModel) => {
      if (item) {
        this.entity = item;

        if (this.searchResultsDialog) {
          this.searchResultsDialog.close();
        }

        this.onItemSelect(item);
        this.itemSelected.emit(true);
      }
    });
  }
}
