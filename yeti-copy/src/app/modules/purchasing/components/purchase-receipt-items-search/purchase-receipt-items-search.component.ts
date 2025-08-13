import { Component, ElementRef, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { ItemsService } from '../../../inventory/services';
import { PurchaseReceiptFormsService } from '../../forms/purchase-receipt-forms.service';
import { ItemPurchaseOrderModel, LineItemModel, PurchaseMiscModel, PurchaseReceiptMiscModel } from '../../models/purchase-receipt/line-item.model';
import { PurchasingMiscChargesService } from '../../services/misc-charges.service';
import { ItemInventoryModalComponent } from 'src/app/modules/inventory/components/item-inventory/item-inventory-modal.component';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { PurchaseReceiptsService } from '../../services/purchase-receipts.service';
import { PurchaseOrderModel } from '../../models/purchase-order.model';
import { PurchaseOrdersService } from '../../services/purchase-orders.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-purchase-receipt-items-search',
  templateUrl: './purchase-receipt-items-search.component.html',
  styleUrls: ['./purchase-receipt-items-search.component.scss']
})
export class PurchasingReceiptItemsSearchComponent implements OnInit {

  @Input() itemCheckup: (item: LineItemModel) => Promise<void>;
  @Input() miscCheckup: (misc: PurchaseMiscModel) => Promise<void>;
  @Input() poNumbers: string[];
 
  @Output() addItem = new EventEmitter<any>();
  @Output() addMisc = new EventEmitter<any>();
  @Output() itemSelected = new EventEmitter();

  @ViewChild('itemsSearchResultsTpl') itemsSearchResultsTpl: TemplateRef<any>;
  @ViewChild('miscsSearchResultsTpl') miscsSearchResultsTpl: TemplateRef<any>;

  searching = false;
  searchForm: FormGroup;
  searchResults: ItemPurchaseOrderModel[] | PurchaseMiscModel[];
  searchResultsDialog: MatDialogRef<DialogComponent>;


  type: 'item' | 'misc' = 'item';
  entity: ItemPurchaseOrderModel | PurchaseMiscModel;
  editForm: FormGroupTyped<Partial<LineItemModel | PurchaseReceiptMiscModel>>;

  constructor(private purchaseReceiptFormsService: PurchaseReceiptFormsService, private purchaseReceiptService: PurchaseReceiptsService, private purchaseOrdersService: PurchaseOrdersService, private miscsService: PurchasingMiscChargesService,
              public dialog: MatDialog, private formBuilder: UntypedFormBuilder, private elementRef: ElementRef, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.searchForm = this.formBuilder.group({
      keyword: ['']
    });
  }

  onTypeChange() {
    this.searchForm.get('keyword').setValue('');
  }

  onSearchSubmit(event) {
    if (this.searching || (this.type === 'item' && !this.searchForm.valid)) {
      event.preventDefault();
      return;
    } else {
      this.searching = true;
    }

    let resultsTemplate: TemplateRef<any>;

    if (this.type === 'item') {
      resultsTemplate = this.itemsSearchResultsTpl;

      this.purchaseOrdersService.getItemPo(this.searchForm.value.keyword).toPromise().then((poList: ItemPurchaseOrderModel[])=>{
        if (poList.length === 1) {
          this.onSearchResultSelect(poList[0]);
        } else {
          this.searchResults = poList;
          this.searchResultsDialog = this.dialog.open(DialogComponent, {
            panelClass: ['dialog-size-medium', 'full-width-content'],
            disableClose: true,
            autoFocus: false,
            data: {
              header: 'Add New ' + this.type[0].toUpperCase() + this.type.substr(1).toLowerCase(),
              subheader: 'Search results for ' + this.searchForm.value.keyword,
              content: resultsTemplate
            }
          });
        }
      }).catch((res: any) => {  this.snackBar.open(res.error.message || 'There was an error', null, { panelClass: ['bg-accent-600', 'text-white'], duration: 6000 }); 
      }).finally(() =>  this.searching = false);
    
    } else if (this.type === 'misc') {

      resultsTemplate = this.miscsSearchResultsTpl;

      this.purchaseReceiptService.getPurchaseMiscs().toPromise().then((miscs: PurchaseMiscModel[])=>{
        
        if (miscs.length === 1) {
          this.onSearchResultSelect(miscs[0]);
        } else {
          this.searchResults = miscs;
          this.searchResultsDialog = this.dialog.open(DialogComponent, {
            panelClass: ['dialog-size-medium', 'full-width-content'],
            disableClose: true,
            autoFocus: false,
            data: {
              header: 'Add New ' + this.type[0].toUpperCase() + this.type.substr(1).toLowerCase(),
              subheader: 'Search results for ' + this.searchForm.value.keyword,
              content: resultsTemplate
            }
          });
        }
        this.searching = false;

      }).catch((res: any) => {  this.snackBar.open(res.error.message || 'There was an error', null, { panelClass: ['bg-accent-600', 'text-white'], duration: 6000 }); 
      }).finally(() =>  this.searching = false);

    }
  }


  // openItemInventoryModal(id: string): void {
  //   this.dialog.open(ItemInventoryModalComponent, {
  //     disableClose: true,
  //     autoFocus: false,
  //     data: id
  //   });
  // }

  onSearchResultSelect(entity: ItemPurchaseOrderModel | PurchaseMiscModel) {

    this.entity = entity;
    if (this.searchResultsDialog) {
      this.searchResultsDialog.close();
    }


    if (this.type === 'item') {
      this.onItemSelect(entity as ItemPurchaseOrderModel);
    } else if (this.type === 'misc') {
      this.onMiscSelect(entity as PurchaseMiscModel);
    }

    this.itemSelected.emit(true);
  }

  private onItemSelect(item: ItemPurchaseOrderModel) {
    this.editForm = this.purchaseReceiptFormsService.getReceiptItemForm();
    this.editForm.patchValue({
      itemno: item.itemno,
      description: item.description,
      location: item.location,
      stockitem: item.stockitem,
      ponumber: item._id,
      polineno: item.polineno,
      qtyoutstanding: item.qtybackord,
      qtyreceived: item.qtybackord,
      qtyinvoiced: item.qtybackord,
      qtyorder: item.qtyorder,
      factor: item.factor,
      unitprice: item.unitprice,
      uom: item.uom,
      priceover: item.priceover,
      discper: item.discper,
      comments: item.comments,
      instructions: item.instructions,
      venditmno: item.venditmno || '',
      vendno: item.vendno,
      vendor: item.vendname
    });

    setTimeout(() => this.elementRef.nativeElement.querySelector('#qtyInput')?.focus());
  }

  private onMiscSelect(miscCharge: PurchaseMiscModel) {
    this.editForm = this.purchaseReceiptFormsService.getMiscItemForm();
    this.editForm.patchValue({ miscno: miscCharge._id, value: miscCharge.value, description: miscCharge.description});
  }

  _removeItem(index,tyoe) {
    this.entity = undefined;
  }
  
  _addItem() {
    this.editForm.markAllAsTouched();
    if (this.editForm.invalid) { return; }

    if (this.type === 'item') {
      // this.checkItem(this.entity as ItemPurchaseOrderModel).then(() => {
        this.addItem.emit({ selected: this.entity, edits: this.editForm.value });
        this.showFirstStep();
      // }, () => null).catch(e => console.error('Item Check Error', e));
    } else if (this.type === 'misc') {
      // this.checkMisc(this.entity as PurchaseMiscModel).then(() => {
        this.addMisc.emit({ selected: this.entity, edits: this.editForm.value });
        this.showFirstStep();
      // }, () => null).catch(e => console.error('Misc Check Error', e));
    }
  }

  private checkItem(item: LineItemModel) {
    return (this.itemCheckup) ? this.itemCheckup(item) : Promise.resolve();
  }

  private checkMisc(misc: PurchaseMiscModel) {
    return (this.miscCheckup) ? this.miscCheckup(misc) : Promise.resolve();
  }

  showFirstStep() {
    setTimeout(() => this.elementRef.nativeElement.querySelector('#searchInput')?.focus());
    this.searchForm.get('keyword').setValue(null);
    this.entity = null;
    this.editForm = null;
    this.itemSelected.emit(false);
  }
}
