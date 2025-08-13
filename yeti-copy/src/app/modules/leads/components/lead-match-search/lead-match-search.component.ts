import { Component, OnInit, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { LeadModel } from '../../models/lead.model';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { CustomerModel } from '../../../customers/models';
import { CustomersService } from '../../../customers/services/customers.service';
import { LeadsService } from '../../services/leads.service';

interface ModalData {
  lead: string | LeadModel ;
}

@Component({
  selector: 'app-lead-match-search',
  templateUrl: './lead-match-search.component.html',
  styleUrls: ['./lead-match-search.component.scss']
})
export class LeadMatchSearchComponent implements OnInit {

  lead: LeadModel;
  loading: boolean;
  searching: boolean;
  errorMessage: string;

  collection: CollectionHandler<CustomerModel>;
  collisions: (CustomerModel | { custWeight: number })[] = [];
  searchResults: CustomerModel[] = [];
  selectedCustomer: CustomerModel;

  constructor(private dialogRef: MatDialogRef<LeadMatchSearchComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private customersService: CustomersService, private leadsService: LeadsService, private snackbar: MatSnackBar) { }

  ngOnInit() {
    this.loading = true;
    const leadId = this.modalData.lead instanceof LeadModel ? this.modalData.lead._id : this.modalData.lead;

    forkJoin([
      this.leadsService.getLead(leadId, { lock: 'true' }).pipe(tap((lead) => this.lead = lead))
    ]).toPromise().then(() => {
      this.customersService.detectCollision({
        address: {
          city: this.lead.city,
          country: this.lead.country,
          isValid: this.lead.addrValid,
          state: this.lead.state,
          street: this.lead.address1,
          zip: this.lead.zip
        },
        contactname: this.lead.firstname + ' ' + this.lead.lastname,
        custname: this.lead.company,
        email: [this.lead.email1, this.lead.email2].filter((email) => email.length > 0),
        fax: [],
        phone: [this.lead.phone]
      }).toPromise().then((collisions) => {
        this.collisions = collisions;
        this.loading = false;
      });
    });
  }

  searchForMatch(searchString: string) {
    this.searching = true;
    this.collection = this.customersService.getCollectionHandler() as CollectionHandler<CustomerModel>;

    if (searchString.length > 0) {
      this.collection = this.collection.setSearch(searchString).setLimit(100);
      this.collection.request().then((results: CustomerModel[]) => {
        this.searchResults = results;
        this.searching = false;
      });
    } else {
      this.searchResults = [];
      this.searching = false;
    }
  }

  onCustomerSelect(event) {
    this.selectedCustomer = event.value;
  }

  saveForm() {
    if (!this.selectedCustomer) { return; }

    this.loading = true;
    this.lead.custno = this.selectedCustomer._id;
    this.lead.status = 'MATCHED';

    this.leadsService.update(this.lead).toPromise().then(() => {
      this.dialogRef.close(this.lead);
      this.snackbar.open('Lead was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res:any) => {
      this.errorMessage = res.error?.message || 'Lead could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.leadsService.getLead(this.lead._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
