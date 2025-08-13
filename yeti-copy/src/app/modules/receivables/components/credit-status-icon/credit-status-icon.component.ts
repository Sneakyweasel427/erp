import {Component, Input, OnInit} from '@angular/core';
import {CreditModel} from '../../models';

@Component({
  selector: 'app-credit-status-icon',
  templateUrl: './credit-status-icon.component.html'
})
export class CreditStatusIconComponent implements OnInit {

  @Input() credit: CreditModel;

  constructor() { }

  ngOnInit(): void {
  }

}
