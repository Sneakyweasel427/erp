import { Component, OnDestroy, OnInit } from '@angular/core';
import { merge, Subscription } from 'rxjs';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';

import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { ItemLocationModel } from '../../../inventory/models';
import { ItemsService } from '../../../inventory/services';
import { LayoutService } from '../../../../layout/layout.service';
import { PurchaseReceiptModel } from '../../models/purchase-receipt.model';
import { PurchaseReceiptFormsService } from '../../forms/purchase-receipt-forms.service';
import {PurchaseReceiptsService} from '../../services/purchase-receipts.service'
import { LineItemModel } from '../../models/purchase-receipt/line-item.model';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-purchase-receipt-create',
  templateUrl: './purchase-receipt-create.component.html'
})

export class PagePurchaseReceiptCreateComponent implements OnInit, OnDestroy {

  formItems: FormGroupTyped<Partial<PurchaseReceiptModel>>;
  ciSearchForm: UntypedFormGroup;

  loading = true;
  saving: boolean;

  formsChanged: boolean;
  formsChangeSub: Subscription;

  receipt: PurchaseReceiptModel;
  itemLocations: ItemLocationModel[];

  constructor(public dialog: MatDialog, private snackBar: MatSnackBar, private  router: Router,
              private layoutService: LayoutService, private itemsService: ItemsService,
              private  purchaseReceiptFormService: PurchaseReceiptFormsService, private purchaseReceiptService: PurchaseReceiptsService) {}

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'New Purchase Receipt'
    });

    this.formItems = this.purchaseReceiptFormService.getCreateForm();
    
    this.ciSearchForm = new UntypedFormGroup({
      invno: new UntypedFormControl('', Validators.required )
    });


    this.receipt = new PurchaseReceiptModel();

    // Check for changes
    this.formsChangeSub = merge(
      this.formItems.valueChanges,
      this.ciSearchForm.valueChanges
    ).subscribe(() => {
      this.formsChanged = true;
    });

    this.itemsService.getItemsLocations().pipe(tap((itemLocations: ItemLocationModel[]) => this.itemLocations = itemLocations)).toPromise().then(() => {
      this.loading = false;
    });
  }

  patchForms(receipt: PurchaseReceiptModel) {
    this.formItems.patchValue(receipt);
  }

  ngOnDestroy() {
    this.formsChangeSub.unsubscribe();
  }

  cancelReceiptCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
          panelClass: 'dialog-size-auto',
          data: {
            content: '<span class="fs-18">Are you sure you want to cancel?</span>',
            panelClass: 'dialog-size-small',
            buttons: [
              { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
              { text: 'Yes', color: 'accent', handler: () => { this.router.navigate(['purchasing/receipts/list']); } }
            ]
          }
        }
      );
    } else {
      this.router.navigate(['purchasing/receipts/list']);
    }
  }

  onStepChanged(event: StepperSelectionEvent) {
    if (event.previouslySelectedStep.completed) {
      const hydratable = [this.formItems];
      if (hydratable.includes(event.previouslySelectedStep.stepControl as FormGroupTyped<Partial<PurchaseReceiptModel>>)) {
        this.receipt.hydrate(event.previouslySelectedStep.stepControl.value);
      }
    }
  }

  selectCI(event){
    if (event && event.items) {
      event.items.forEach((item)=>{
        const lineItem = new LineItemModel().hydrate(item);
        const newItemForm = this.purchaseReceiptFormService.getReceiptItemForm() as FormGroupTyped<LineItemModel>;
        newItemForm.patchValue(lineItem);
        newItemForm.get('qtyreceived').setValue(newItemForm.get('qtyinvoiced').value);
        newItemForm.valueChanges.subscribe(values => lineItem.hydrate(values));
        (this.formItems.get('items') as FormArray).push(newItemForm);
       })

       this.ciSearchForm.patchValue({
        invno: event._id
      })
    } else {
      this.receipt = new PurchaseReceiptModel();
      (this.formItems.get('items') as FormArray).clear();
      this.ciSearchForm.get('invno').setValue('');
    }
  }

  handleSave() {
    if (this.formItems.invalid) {
      this.formItems.markAllAsTouched();
      return;
    }

    this.saving = true;

    
    this.receipt.hydrate(this.formItems.value);
    this.receipt.hydrate(this.ciSearchForm.value);

    this.purchaseReceiptService.create(this.receipt).toPromise().then((newreceipt: PurchaseReceiptModel) => {
      setTimeout(() => {
        this.router.navigate(['purchasing', 'receipts', 'list']);
      });
    }).catch((res) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.saving = false;
    });
  }
}
