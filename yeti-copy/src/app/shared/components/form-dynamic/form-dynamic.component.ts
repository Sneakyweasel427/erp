import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';

import { InputConfig } from '../input-dynamic/input-dynamic.component';

@Component({
  selector: 'app-form-dynamic',
  templateUrl: './form-dynamic.component.html',
  styleUrls: ['./form-dynamic.component.scss']
})
export class FormDynamicComponent implements OnInit {

  @Input() formGroup: UntypedFormGroup;
  @Input() inputs: InputConfig[];
  @Input() cols = 1;

  @Output() ready: EventEmitter<UntypedFormGroup> = new EventEmitter();

  constructor() { }

  ngOnInit(): void {
    if (!this.formGroup) {
      this.formGroup = new UntypedFormGroup({});
    }
  }

  addFormControl(name: string, control: UntypedFormControl) {
    setTimeout(() => {
      this.formGroup.addControl(name, control);
      if (Object.keys(this.formGroup.controls).length === this.inputs.length) {
        this.ready.emit(this.formGroup);
      }
    });
  }
}
