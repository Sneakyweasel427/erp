import { Component, OnInit, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';

import { ReferencesService } from '../../services/references.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ItemModel } from 'src/app/modules/inventory/models';
import { SkelethonConfig, SKELETHON_COLUMN_TYPE } from 'src/app/shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-references-search-results',
  templateUrl: './references-search-results.component.html',
  styleUrls: ['./references-search-results.component.scss']
})
export class ReferencesSearchResultsComponent implements OnInit {

  collection: CollectionHandler<ItemModel>;
  referenceType: string;

  loading: boolean;
  loadMoreItems: boolean;
  results: any[];
  skelethonConfig: SkelethonConfig;

  constructor(@Inject(MAT_DIALOG_DATA) public modalData: any, public dialogRef: MatDialogRef<ReferencesSearchResultsComponent>, public dialog: MatDialog,
              public referencesService: ReferencesService) { }

  ngOnInit(): void {
    this.loading = true;

    this.referenceType = this.modalData.referenceType;
    this.collection = this.modalData.collection.setSearch(this.modalData.searchValue);

    this.collection.request().then((res: any) => {
      this.results = res;
      this.loading = false;
    });

    this.skelethonConfig = {
      columnClass: 'p-1',
      rowClass: 'border-primary-600 border-bottom pb-2 mb-2',
      rows: Array(10).fill({ columns: [{ type: SKELETHON_COLUMN_TYPE.LINE }] })
    };
  }

  loadMore() {
    this.loadMoreItems = true;
    this.collection.nextPage().then((res: any) => {
      this.results = this.results.concat(res);
      this.loadMoreItems = false;
    })
  }

  selectDocument(document) {
    this.dialogRef.close(document);
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
