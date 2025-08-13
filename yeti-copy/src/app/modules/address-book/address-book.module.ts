import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from './../../shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';

// components
import { AddressBookComponent } from './components/address-book/address-book.component';
import { AddressBookListComponent } from './components/address-book-list/address-book-list.component';
import { AddressBookFormComponent } from './components/address-book-form/address-book-form.component';
import { AddressBookDetailsComponent } from './components/address-book-details/address-book-details.component';
import { AddressBookLocationComponent } from './components/address-book-location/address-book-location.component';

// services
import { AddressBookService } from './services/address-book.service';

@NgModule({
  declarations: [
    AddressBookComponent,
    AddressBookListComponent,
    AddressBookFormComponent,
    AddressBookDetailsComponent,
    AddressBookLocationComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    AddressBookComponent
  ],
  providers: [AddressBookService]
})
export class AddressBookModule { }
