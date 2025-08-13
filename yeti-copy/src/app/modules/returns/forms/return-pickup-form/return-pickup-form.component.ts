import {Component, Input, OnDestroy, OnInit} from '@angular/core';
import { Subscription } from 'rxjs';

import { ReturnModel } from '../../models/return.model';
import { Country } from '../../../../shared/interfaces';
import { ShipAddress } from '../../../sales/models/order.model';
import { Contact } from '../../../receivables/models/invoice.model';

@Component({
  selector: 'app-return-pickup-form',
  templateUrl: './return-pickup-form.component.html'
})
export class ReturnPickupFormComponent implements OnInit, OnDestroy {

  @Input() formGroup: FormGroupTyped<Partial<ReturnModel>>;
  @Input() shipTo: ShipAddress;
  @Input() shipContact: Contact;
  @Input() countries: Country[];

  pickupSameAsShipping: boolean;
  formChangesSub: Subscription;

  constructor() { }

  ngOnInit(): void {
    if (this.shipTo && this.shipContact) {
      this.formChangesSub = this.formGroup.valueChanges.subscribe(() => {
        this.checkPickupAddress();
      });
      this.checkPickupAddress();
    }
  }

  ngOnDestroy() {
    if (this.formChangesSub) {
      this.formChangesSub.unsubscribe();
    }
  }

  checkPickupAddress() {
    const pickupAddress = JSON.stringify(
      this.formGroup.get('pickup.address.address').value.toString() + this.formGroup.get('pickup.address.city').value.toString() + this.formGroup.get('pickup.address.state').value.toString()
      + this.formGroup.get('pickup.address.zip').value.toString() + this.formGroup.get('pickup.address.country').value.toString() + this.formGroup.get('pickup.address.rdi').value.toString()
      + this.formGroup.get('pickup.address.isValid').value.toString()
    );
    const invoiceShipTo = JSON.stringify(
      this.shipTo.address + this.shipTo.city + this.shipTo.state + this.shipTo.zip
      + this.shipTo.country + this.shipTo.rdi + this.shipTo.isValid
    );
    const pickupContact = JSON.stringify(this.formGroup.get('pickup.contact.name').value.toString() + this.formGroup.get('pickup.contact.email').value.toString() + this.formGroup.get('pickup.contact.phone').value.toString());
    const invoiceShipContact = JSON.stringify(this.shipContact.name + this.shipContact.email + this.shipContact.phone);

    if ((pickupAddress === invoiceShipTo) && (pickupContact === invoiceShipContact)) {
      return this.pickupSameAsShipping = true;
    } else {
      return this.pickupSameAsShipping = false;
    }
  }

  setPickupAsShipping(checked) {
    if (checked) {
      this.setPickupDetails();
    } else {
      this.clearPickupDetails();
    }
    this.formGroup.get('pickup').markAsUntouched();
  }

  setPickupDetails() {
    this.formGroup.get('pickup.address.address').setValue(this.shipTo.address);
    this.formGroup.get('pickup.address.city').setValue(this.shipTo.city);
    this.formGroup.get('pickup.address.zip').setValue(this.shipTo.zip);
    this.formGroup.get('pickup.address.country').setValue(this.shipTo.country);
    this.formGroup.get('pickup.address.state').setValue(this.shipTo.state.trim());
    this.formGroup.get('pickup.address.phone').setValue(this.shipTo.phone);
    this.formGroup.get('pickup.address.rdi').setValue(this.shipTo.rdi);
    this.formGroup.get('pickup.address.isValid').setValue(this.shipTo.isValid);
    this.formGroup.get('pickup.address.notes').setValue(this.shipTo.notes);
    this.formGroup.get('pickup.contact.name').setValue(this.shipContact.name);
    this.formGroup.get('pickup.contact.phone').setValue(this.shipContact.phone);
    this.formGroup.get('pickup.contact.email').setValue(this.shipContact.email);
  }

  clearPickupDetails() {
    this.formGroup.get('pickup.address.address').setValue('');
    this.formGroup.get('pickup.address.city').setValue('');
    this.formGroup.get('pickup.address.zip').setValue('');
    this.formGroup.get('pickup.address.country').setValue('');
    this.formGroup.get('pickup.address.state').setValue('');
    this.formGroup.get('pickup.address.phone').setValue('');
    this.formGroup.get('pickup.address.rdi').setValue('');
    this.formGroup.get('pickup.address.isValid').setValue('');
    this.formGroup.get('pickup.address.notes').setValue('');
    this.formGroup.get('pickup.contact.name').setValue('');
    this.formGroup.get('pickup.contact.phone').setValue('');
    this.formGroup.get('pickup.contact.email').setValue('');
  }
}
