import { Component, Input, OnInit } from '@angular/core';

import { ItemModel } from '../../models';

@Component({
  selector: 'app-component-basic-info-form',
  templateUrl: './component-basic-info-form.component.html',
  styleUrls: ['./component-basic-info-form.component.scss']
})
export class ComponentBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ItemModel>>;
  @Input() tags: string[];
  constructor() { }

  ngOnInit(): void {
  }

}
