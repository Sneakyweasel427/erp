import { Component, Input, OnInit } from '@angular/core';

import { Country } from 'src/app/shared/interfaces';
import { PurchaseOrderModel } from '../../models/purchase-order.model';
import { AddressBookContact } from 'src/app/modules/address-book/components/address-book/address-book.component';

@Component({
  selector: 'app-po-vendor-form',
  templateUrl: './po-vendor-form.component.html',
  styleUrls: ['./po-vendor-form.component.scss']
})
export class POVendorFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<PurchaseOrderModel>>;
  @Input() countries: Country[];
  @Input() addressBook: AddressBookContact[];

  constructor() { }

  ngOnInit(): void { }

}
