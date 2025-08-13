import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AddressBookContact } from 'src/app/modules/address-book/components/address-book/address-book.component';
import { PaymentTermModel } from 'src/app/modules/customers/models';
import { ItemLocationModel } from 'src/app/modules/inventory/models';
import { Country } from 'src/app/shared/interfaces';

@Component({
  selector: 'app-purchase-receipt-info-form',
  templateUrl: './purchase-receipt-info-form.component.html',
  styleUrls: ['./purchase-receipt-info-form.component.scss']
})
export class PurchaseReceiptInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() addressbook: AddressBookContact[];
  @Input() countries: Country[];
  @Input() locations: ItemLocationModel[];
  @Input() paymentTerms: PaymentTermModel[];

  today: Date = new Date();

  constructor() { }

  ngOnInit(): void {}

  selectLocation(event) {
    const location = this.locations.find(loc => loc._id === event.value);

    this.formGroup.get('billto').patchValue(location.location);
    this.formGroup.get('billcontact').patchValue(location.contact);
  }
 
  mapDatePickerValue(timestamp: number) {
    if (!timestamp) { return; }
    return new Date(timestamp * 1000);
  }

  onDateChanged(controlName: string, value) {
    this.formGroup.get(controlName).setValue(new Date(value).getTime() / 1000);
  }

}
