import { Component, OnInit, Inject, ViewChild } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MatDialog, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { TicketsService } from '../../../services/tickets.service';
import { TicketModel } from '../../../models/ticket.model';
import { ReferencesService } from '../../../services/references.service';
import { ReferencesSearchResultsComponent } from '../../../components/references-search-results/references-search-results.component';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ItemModel } from 'src/app/modules/inventory/models';
import { SkelethonConfig } from 'src/app/shared/components/skelethon/skelethon.component';

export interface DialogData {
  ticket: TicketModel;
}

@Component({
  selector: 'app-add-document',
  templateUrl: './add-document.component.html',
  styleUrls: ['./add-document.component.scss']
})
export class AddDocumentComponent implements OnInit {

  @ViewChild('linkedDocuments') matTable;

  form: FormGroup;
  ticket: TicketModel;

  collection: CollectionHandler<ItemModel>;
  referenceType: string;

  searchRef: boolean;
  loading: boolean;
  loadMoreItems: boolean;
  results: any[];
  skelethonConfig: SkelethonConfig;

  constructor(@Inject(MAT_DIALOG_DATA) public modalData: DialogData, public dialogRef: MatDialogRef<AddDocumentComponent>, public dialog: MatDialog, private formBuilder: UntypedFormBuilder,
              private referencesService: ReferencesService, private ticketsService: TicketsService, private snackBar: MatSnackBar) { }

  ngOnInit(): void {
    this.ticket = new TicketModel().hydrate(this.modalData.ticket.extract());

    this.form = this.formBuilder.group({
      type: ['', Validators.required],
      search: ['', Validators.required]
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  save() {
    this.loading = true;
    this.ticketsService.updateTicket(this.ticket).toPromise().then((response: TicketModel) => {
      this.dialogRef.close(response);
    }).catch((res:any) => {
      this.loading = false;
      this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000 });
    });
  }

  searchForReference() {
    this.form.markAllAsTouched();
    if (this.form.invalid) { return; }

    this.searchRef = true;
    this.referenceType = this.form.value.type;
    
    this.collection = this.referencesService.searchRefDocuments({type: this.form.value.type, id: this.form.value.search});

    this.collection =  this.collection.setSearch(this.form.value.search);

    this.collection.request().then((res: any) => {
      this.results = res;
      this.searchRef = false;
    });

  }

  loadMore() {
    this.loadMoreItems = true;
    this.collection.nextPage().then((res: any) => {
      this.results = this.results.concat(res);
      this.loadMoreItems = false;
    })
  }

  selectDocument(document) {
    this.addReference(this.form.value.type, document._id);
    this.save();
  }

  clearForm() {
    this.form.reset();
    // TODO: See how we can set the form back to initial state
  }

  addReference(type: string, id: string) {
    this.ticket.references.push({ type, id });
  }
}
