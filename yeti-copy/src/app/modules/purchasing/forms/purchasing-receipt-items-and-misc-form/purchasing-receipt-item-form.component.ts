import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-purchasing-receipt-item-form',
  templateUrl: './purchasing-receipt-item-form.component.html',
  styleUrls: ['./purchasing-receipt-item-form.component.scss']
})
export class PurchasingReceiptItemFormComponent implements OnInit {

  @Input() formGroup: FormGroup;

  showCommentsInput: boolean;
  showInstructionsInput: boolean;

  constructor() { }

  ngOnInit(): void {
    this.showCommentsInput = !!this.formGroup.get('comments').value.length;
    this.showInstructionsInput = !!this.formGroup.get('instructions').value.length;
  }
}
