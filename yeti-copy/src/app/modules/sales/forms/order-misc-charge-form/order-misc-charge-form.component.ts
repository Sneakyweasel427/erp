import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-order-misc-charge-form',
  templateUrl: './order-misc-charge-form.component.html',
  styleUrls: ['./order-misc-charge-form.component.scss']
})
export class OrderMiscChargeFormComponent implements OnInit {

  @Input() formGroup: FormGroup;

  @Output() remove = new EventEmitter<void>();

  constructor() { }

  ngOnInit(): void {
    if (this.formGroup.get('auto').value === true) {
      this.formGroup.disable({emitEvent: false});
    }
  }
}
