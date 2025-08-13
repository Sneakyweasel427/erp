import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-item-type-form',
  templateUrl: './item-type-form.component.html',
  styleUrls: ['./item-type-form.component.scss']
})
export class ItemTypeFormComponent implements OnInit {

  @Input() formGroup: FormGroup;

  types = [{ 
    label: 'Inventory Item',
    value: 'inventory'
  }, {
    label: 'Made to Order Item',
    value: 'mto'
  }]

  constructor() { }

  ngOnInit(): void { }

}
