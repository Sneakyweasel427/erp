import {Component, Input, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {CreditModel, InvoiceModel} from '../../models';
import {ItemLocationModel} from '../../../inventory/models';
import {MiscChargeModel} from '../../../sales/models';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import {DialogComponent} from '../../../../shared/components/dialog/dialog.component';
import {MiscChargesService} from '../../../sales/services';
import {CreditsFormsService} from '../credits-forms.service';
import {UntypedFormBuilder} from '@angular/forms';
import { CreditMiscModel } from '../../models/credit.model';

@Component({
  selector: 'app-credit-items-form',
  templateUrl: './credit-items-form.component.html',
  styleUrls: ['./credit-items-form.component.scss']
})
export class CreditItemsFormComponent implements OnInit {
  
  @Input() formGroup: FormGroupTyped<Partial<CreditModel>>;
  @Input() itemLocations: ItemLocationModel[];
  @Input() invoice: InvoiceModel;

  @ViewChild('miscsSearchResultsTpl') miscsSearchResultsTpl: TemplateRef<any>;

  searching = false;
  searchForm: FormGroup;
  searchResults: MiscChargeModel[];
  searchResultsDialog: MatDialogRef<DialogComponent>;

  constructor(private miscsService: MiscChargesService, public dialog: MatDialog, private formsService: CreditsFormsService, private fb: UntypedFormBuilder) { }

  ngOnInit(): void {
    this.searchForm = this.fb.group({
      keyword: ['']
    });
  }

  toggleItem(index) {
    if ((this.formGroup.get('items') as FormArray).at(index).enabled) {
      (this.formGroup.get('items') as FormArray).at(index).disable();
    } else {
      (this.formGroup.get('items') as FormArray).at(index).enable();
    }
  }

  removeMisc(index) {
    (this.formGroup.get('misc') as FormArray).removeAt(index);
  }

  onSearchSubmit(event) {
    if (this.searching) {
      event.preventDefault();
      return;
    } else {
      this.searching = true;
    }

    const collection = this.miscsService.getCollectionHandler();
    const resultsTemplate = this.miscsSearchResultsTpl;

    collection.setSearch(this.searchForm.value.keyword).setLimit(100).request().then((results: any) => {
      if (results.length === 1) {
        this.onSearchResultSelect(results[0]);
      } else {
        this.searchResults = results;
        this.searchResultsDialog = this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Add New Misc Charge',
            subheader: this.searchForm.value.keyword ? 'Search results for ' + this.searchForm.value.keyword : '',
            content: resultsTemplate
          }
        });
      }
    }).finally(() => this.searching = false);
  }

  onSearchResultSelect(misc: MiscChargeModel) {
    // this.entity = misc;
    if (this.searchResultsDialog) {
      this.searchResultsDialog.close();
    }
    const _misc = new CreditMiscModel();
    _misc.lineno = '';
    _misc.miscno = misc._id;
    _misc.description = misc.description;
    _misc.extprice = misc.value;
    _misc.topay = misc.value;
    _misc.chargeonce = misc.chargeonce;
    _misc.type = 'fixed';
    _misc.value = misc.value;
    
    const newMiscForm = this.formsService.getMiscForm(_misc);
    (this.formGroup.get('misc') as FormArray).push(newMiscForm);
  }

  // Calculate Totals for View

  _calculateItemsTotal(formGroup: FormGroup) {
    if (!formGroup.value.items) { return 0; }
    return formGroup.value.items?.reduce((total, current) => total + current.unitprice * current.qtyreturn, 0);
  }

  _calculateDiscount(formGroup: FormGroup) {
    const itemTotal = this._calculateItemsTotal(formGroup);
    return (itemTotal * formGroup.value.discper) / 100;
  }

  _calculateMiscTotal(formGroup: FormGroup) {
    const itemTotal = this._calculateItemsTotal(formGroup);
    let miscTotal = 0;
    (formGroup.get('misc') as FormArray).controls.forEach((misc) => {
      if (misc.get('type').value === 'percent') {
        miscTotal += (misc.get('value').value * itemTotal) / 100;
        misc.get('extprice').setValue((misc.get('value').value * itemTotal) / 100);
      } else {
        miscTotal += misc.get('extprice').value;
      }
    });
    return miscTotal;
  }

  _calculateNetValue(formGroup: FormGroup) {
    return this._calculateItemsTotal(formGroup) + this._calculateMiscTotal(formGroup) - this._calculateDiscount(formGroup);
  }

  _calculateTaxes(formGroup: FormGroup) {
    const netValue = this._calculateNetValue(formGroup);
    return netValue / this.invoice?.invoicetotal * formGroup.value.taxamt;
  }

  _calculateTotal(formGroup: FormGroup) {
    return this._calculateNetValue(formGroup) + this._calculateTaxes(formGroup);
  }
}
