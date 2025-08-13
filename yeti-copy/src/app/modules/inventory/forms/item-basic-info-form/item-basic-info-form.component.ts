import { Component, Input, OnInit } from '@angular/core';

import { ItemModel } from '../../models';

@Component({
  selector: 'app-item-basic-info-form',
  templateUrl: './item-basic-info-form.component.html'
})
export class ItemBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ItemModel>>;
  @Input() tags: string[];

  constructor() { }

  ngOnInit(): void {
  }

}
