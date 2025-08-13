import { Component, Input, OnInit } from '@angular/core';

import { ItemLocationModel } from '../../../inventory/models';

@Component({
  selector: 'app-ci-lineitem-form',
  templateUrl: './ci-lineitem-form.component.html',
  styleUrls: ['./ci-lineitem-form.component.scss']
})
export class CILineItemFormComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() locations: ItemLocationModel[];

  showComments: boolean;
  showInstructions: boolean;

  constructor() { }

  ngOnInit(): void {
    this.showComments = !!this.formGroup.get('comments').value.length;
    this.showInstructions = !!this.formGroup.get('instructions').value.length;
  }

}
