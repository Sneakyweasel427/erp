import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-purchasing-receipt-misc-form',
  templateUrl: './purchasing-receipt-misc-form.component.html',
  styleUrls: ['./purchasing-receipt-misc-form.component.scss']
})
export class PurchasingReceiptMiscFormComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() poNumbers: string[];

  constructor() { }

  ngOnInit(): void {
  }
}
