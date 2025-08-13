import { Component, OnInit, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { ItemCookbookModel, ItemModel } from '../../models';
import { ItemCookbookBuildResponse } from '../../models/item-cookbook.model';

interface ItemBuilderModalData {
    startFrom: ItemModel | ItemCookbookModel | undefined;
    pricelist: string;
}

@Component({
    selector: 'app-item-builder-modal',
    templateUrl: './item-builder-modal.component.html',
    styleUrls: ['./item-builder-modal.component.scss']
})
export class ItemBuilderModalComponent implements OnInit {

    cookbook: ItemCookbookModel;
    builtItem: ItemModel;
    builtImages: string[];

    constructor(private dialogRef: MatDialogRef<ItemBuilderModalComponent>, @Inject(MAT_DIALOG_DATA) public data: ItemBuilderModalData) { }

    ngOnInit() { }

    onBuilderChange(change: ItemCookbookBuildResponse) {
        this.cookbook = change.cookbook;
        this.builtItem = change.item;
        this.builtImages = change.images;
    }

    close() {
        this.dialogRef.close();
    }

    save() {
        this.dialogRef.close(this.builtItem);
    }
}