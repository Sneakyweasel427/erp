import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { forkJoin, merge, of, Subscription } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { UntypedFormArray } from '@angular/forms';

import { VendorGroupModel, VendorModel, VendorStatusModel } from '../../models';
import { CountriesService } from '../../../../shared/services';
import { FormsService } from '../../forms/forms.service';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { Country } from '../../../../shared/interfaces';
import { VendorsService, VendorStatusService } from '../../services';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { PaymentTermModel } from '../../../customers/models';
import { PaymentTermsService } from '../../../customers/services';
import { AddressBookContact } from '../../../address-book/components/address-book/address-book.component';
import { VendorGroupsService } from '../../services/vendor-groups.service';
import { Address } from '../../../../shared/components/form-address/form-address.component';
import { LayoutService } from '../../../../layout/layout.service';
import { GlProcessingModel } from '../../../gl/models/gl-processing.model';
import { GlAccountModel } from '../../../gl/models/gl-account.model';
import { GlProcessingService } from '../../../gl/services/gl-processing.service';
import { BanksService } from '../../../banking/services/banks.service';
import { GlAccountsService } from '../../../gl/services/gl-accounts.service';
import { BankModel } from '../../../banking/models/bank.model';


@Component({
  selector: 'app-vendor-create',
  templateUrl: './vendor-create.component.html'
})
export class VendorCreateComponent implements OnInit, OnDestroy {

  @ViewChild('collidedVendors') customerCollisionsTemplate: TemplateRef<any>;

  loading: boolean;
  saving: boolean;
  vendorCollisions: any[];

  formBasicInfo: FormGroupTyped<Partial<VendorModel>>;
  formSettings: FormGroupTyped<Partial<VendorModel>>;
  formPurchasingSettings: FormGroupTyped<Partial<VendorModel>>;
  formAddressbook: FormGroupTyped<Partial<VendorModel>>;

  formsChanged: boolean;
  formsChangeSub: Subscription;

  vendorStatusList: VendorStatusModel[];
  vendorGroups: VendorGroupModel[];
  countries: Country[];
  paymentTerms: PaymentTermModel[];
  glProcessing: GlProcessingModel[];
  glAccounts: GlAccountModel[];
  banks: BankModel[];
  vendor: VendorModel;

  constructor(public dialog: MatDialog, private countriesService: CountriesService, private layoutService: LayoutService,
              private snackBar: MatSnackBar, private  router: Router, private vendorsFormService: FormsService,
              private vendorStatusService: VendorStatusService, private vendorGroupService: VendorGroupsService,
              private paymentTermsService: PaymentTermsService, private vendorGlProcessingService: GlProcessingService,
              private banksService: BanksService, private vendorsService: VendorsService, private vendorGlAccountsService: GlAccountsService) {}

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'New Vendor'
    });

    this.formBasicInfo = this.vendorsFormService.getBasicInfoForm();
    this.formAddressbook = this.vendorsFormService.getAddressbookForm();
    this.formSettings = this.vendorsFormService.getVendorSettingsForm();
    this.formPurchasingSettings = this.vendorsFormService.getVendorPurchasingForm();

    this.fetchFormsRequiredData().then(() => {
      this.vendor = new VendorModel();
    });


    // Add initial addreessbook entry
    this.addContactPerson({ isMainContact: true });

    // Chech for changes
    this.formsChangeSub = merge(
      this.formBasicInfo.valueChanges,
      this.formAddressbook.valueChanges,
      this.formSettings.valueChanges,
      this.formPurchasingSettings.valueChanges
    ).subscribe(() => {
      this.formsChanged = true;
    });
  }

  ngOnDestroy() {
    this.formsChangeSub.unsubscribe();
  }

  fetchFormsRequiredData() {
    this.loading = true;

    return forkJoin([
      this.vendorStatusService.getStatuses().pipe(tap((statuses) => this.vendorStatusList = statuses)),
      this.vendorGroupService.getVendorGroups().pipe(tap((vendorGroups) => this.vendorGroups = vendorGroups)),
      this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)),
      this.vendorGlProcessingService.getGlProcessing('AP').pipe(tap((glProcessing: GlProcessingModel[]) => this.glProcessing = glProcessing)),
      this.vendorGlAccountsService.getGlAccounts().pipe(tap((glAccounts: GlAccountModel[]) => this.glAccounts = glAccounts)),
      this.banksService.getBanks().pipe(tap((banks: BankModel[]) => this.banks = banks)),
      of(this.countriesService.getCountries()).pipe((tap((countries) => this.countries = countries))),
    ]).toPromise()
      .then(() => this.loading = false)
      .catch((res) => {
        this.saving = false;
        const snackbarRef = this.snackBar.open(res.error?.message, 'Retry', { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        snackbarRef.onAction().toPromise().then(() => {
          this.handleSave();
        });
      });
  }

  cancelVendorCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
          panelClass: 'dialog-size-auto',
          data: {
            content: '<span class="fs-18">Are you sure you want to cancel?</span>',
            panelClass: 'dialog-size-small',
            buttons: [
              { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
              { text: 'Yes', color: 'accent', handler: () => { this.router.navigate(['vendors/vendors/list']); } }
            ]
          }
        }
      );
    } else {
      this.router.navigate(['vendors/vendors/list']);
    }
  }

  onStepChanged(event: StepperSelectionEvent) {
    if (event.previouslySelectedStep.completed) {
      const hydratable = [this.formBasicInfo, this.formAddressbook, this.formSettings, this.formPurchasingSettings];
      if (hydratable.includes(event.previouslySelectedStep.stepControl as FormGroupTyped<Partial<VendorModel>>)) {
        this.vendor.hydrate(event.previouslySelectedStep.stepControl.value);
      }
    }
  }
  addContactPerson({ isMainContact }: { isMainContact?: boolean } = {}) {
    const contactPerson = this.vendorsFormService.getNewContactPersonFormGroup({ isMainContact });
    const contactPhoneArray = contactPerson.get('phone') as UntypedFormArray;
    const contactWorkPhone = contactPhoneArray.at(0);
    const contactEmailArray = contactPerson.get('email') as UntypedFormArray;
    const contactEmail = contactEmailArray.at(0);

    contactPerson.get('sameAsAddress').valueChanges
      .subscribe((isChecked: boolean) => {
        if (isChecked) {
          const phone = this.formBasicInfo.get('address').get('phone').value;
          const email = this.formBasicInfo.get('address').get('email').value;

          contactEmail.get('value').setValue(email);
          contactWorkPhone.get('value').setValue(phone);
        } else {
          contactEmail.get('value').setValue('');
          contactWorkPhone.get('value').setValue('');
        }
      });
    (this.formAddressbook.get('addressbook') as FormArrayTyped<AddressBookContact>).push(contactPerson);
  }

  removeAddressContactPersonAt(addressFormGroupIndex: number) {
    (this.formAddressbook.get('addressbook') as FormArrayTyped<AddressBookContact>).removeAt(addressFormGroupIndex);
  }

  createVendor() {
    const vendor = new VendorModel()
      .hydrate(this.formBasicInfo.value)
      .hydrate(this.formAddressbook.value)
      .hydrate(this.formSettings.value)
      .hydrate(this.formPurchasingSettings.value);


    this.vendorsService.create(vendor).toPromise().then((newVendor) => {
      setTimeout(() => {
        this.router.navigate([`vendors/vendors/${newVendor._id}`], {}).then(() => {
          this.saving = false;
        });
      });
    }).catch((res) => {
      this.saving = false;
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    });
  }

  showCollisionDialog(vendorCollisions) {
    this.vendorCollisions = vendorCollisions;

    this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-auto',
      disableClose: true,
      data: {
        header: 'Collision detected',
        subHeader: 'The following vendors are similar to the one you want to create.',
        content: this.customerCollisionsTemplate,
        disableCloseBtn: true,
        buttons: [
          { text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel',  handler: () => this.saving = false },
          { text: 'Create New Vendor', color: 'accent', handler: () => this.createVendor() }
        ]
      }
    });
  }

  handleSave() {
    if (this.formPurchasingSettings.invalid) { this.formPurchasingSettings.markAllAsTouched(); return; }

    this.saving = true;

    const address = this.formBasicInfo.get('address') as FormGroupTyped<Address>;
    const firstContact = (this.formAddressbook.get('addressbook') as FormArrayTyped<AddressBookContact>).at(0) as FormGroupTyped<AddressBookContact>;
    this.vendorsService.detectCollision({
      address: {
        city: address.get('city').value,
        country: address.get('country').value,
        isValid: address.get('isValid').value,
        state: address.get('state').value,
        street: address.get('address').value,
        zip: address.get('zip').value
      },
      contactname: firstContact.get('firstname').value,
      vendname: this.formBasicInfo.get('vendname').value,
      email: [address.get('email').value],
      fax: [address.get('fax').value],
      phone: [address.get('phone').value]
    }).toPromise().then((vendorCollisions) => {
      if (vendorCollisions.length) {
        this.showCollisionDialog(vendorCollisions);
      } else {
        this.createVendor();
      }
    }).catch((res) => {
        this.saving = false;
        const snackbarRef = this.snackBar.open(res.error?.message, 'Retry', { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        snackbarRef.onAction().toPromise().then(() => {
            this.handleSave();
          });
        });
  }
}
