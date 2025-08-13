import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

import { ItemLocationModel } from '../../../inventory/models';


@Component({
  selector: 'app-requisition-item-form',
  templateUrl: './requisition-item-form.component.html',
  styleUrls: ['./requisition-item-form.component.scss']
})
export class RequisitionItemFormComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() itemLocations: ItemLocationModel[];

  @Output() remove = new EventEmitter<void>();

  showCommentsInput: boolean;

  constructor() { }

  ngOnInit(): void {}

  onRemove() {
    this.remove.emit();
  }
}
