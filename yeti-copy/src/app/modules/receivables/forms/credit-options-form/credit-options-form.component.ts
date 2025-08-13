import {Component, Input, OnInit} from '@angular/core';

import {CreditModel} from '../../models';

@Component({
  selector: 'app-credit-options-form',
  templateUrl: './credit-options-form.component.html',
  styleUrls: ['./credit-options-form.component.scss']
})
export class CreditOptionsFormComponent implements OnInit {
  
  @Input() formGroup: FormGroupTyped<Partial<CreditModel>>;
  @Input() source: string;

  constructor() { }

  ngOnInit(): void {}

}
