import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UntypedFormBuilder } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { map, tap } from 'rxjs/operators';

import { ItemModel } from '../../../../models';
import { InputConfig } from '../../../../../../shared/components/input-dynamic/input-dynamic.component';
import { ItemsService } from '../../../../services';

interface ModalData {
  component: ItemModel | string;
  group: ItemModel['attributesList'][0];
}
@Component({
  selector: 'app-component-edit-custom-attributes',
  templateUrl: './component-edit-custom-attributes.component.html',
  styleUrls: ['./component-edit-custom-attributes.component.scss']
})
export class ComponentEditCustomAttributesComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  component: ItemModel;
  group: ItemModel['attributesList'][0];

  formCustomAttributes: FormGroupTyped<Partial<ItemModel>>;
  inputs: InputConfig[];
  constructor(private dialogRef: MatDialogRef<ComponentEditCustomAttributesComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private itemsService: ItemsService, private snackBar: MatSnackBar, private fb: UntypedFormBuilder) { }

  ngOnInit() {
    this.loading = true;

    const componentId = this.modalData.component instanceof ItemModel ? this.modalData.component._id : this.modalData.component;
    this.group = this.modalData.group;

    forkJoin([
      this.itemsService.getItem(componentId, { lock: 'true' }).pipe(tap((component: ItemModel) => this.component = component)),
      this.itemsService.getCustomAttributes().pipe(
        map(groups => groups.find(gr => gr._id === this.group._id)),
        tap(response => this.inputs = Object.values(response.attributes).map((attr: any) => Object.assign({ name: attr.field, label: attr.label }, attr.input)))
      )
    ]).toPromise().catch((res: any) => {
      const errorMsg = res?.error?.message ? res.error.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMsg, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  prepareForm(formGroup) {
    const innerForm = {};
    innerForm[this.group._id] = formGroup;
    this.formCustomAttributes = this.fb.group({
      attributes: this.fb.group(innerForm)
    });

    this.formCustomAttributes.patchValue(this.component);
    this.formCustomAttributes.markAllAsTouched();
  }

  save() {
    if (this.formCustomAttributes.invalid) {
      this.formCustomAttributes.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.component.hydrate(this.formCustomAttributes.value);
    this.itemsService.update(this.component).toPromise().then((component: ItemModel) => {
      this.dialogRef.close(component);
      this.snackBar.open('Component was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res: any) => {
      this.errorMessage = res.error?.message || 'Component could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.itemsService.getItem(this.component._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
