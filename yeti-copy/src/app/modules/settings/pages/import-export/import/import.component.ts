import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { lastValueFrom } from 'rxjs';

import { ItemsService } from '../../../../inventory/services';

@Component({
  selector: 'app-import',
  templateUrl: './import.component.html',
  styleUrls: ['./import.component.scss']
})
export class ImportComponent implements OnInit {

  @Input() categories: any[];
  loading: boolean;
  formGroup: FormGroup;
  errorMessage: string;

  constructor(private fb: FormBuilder, private itemsService: ItemsService, private snackBar: MatSnackBar) { }

  ngOnInit(): void {
    this.formGroup = this.fb.group({
      cookbookid: ['', Validators.required],
      documents: [[], Validators.compose([Validators.required, Validators.minLength(1), Validators.maxLength(1)])]
    });
  }

  handleRequest() {
    if (this.formGroup.invalid) {
      return;
    }
    this.loading = true;
    lastValueFrom(this.itemsService.importItem(this.formGroup.value)).then((res) => {
      const successMessage = res.message ? res.message : 'Item was successfully imported';
      this.snackBar.open( successMessage, null, { duration: 5000, panelClass: ['bg-success', 'text-white'] });
      this.formGroup.get('cookbookid').setValue('');
      this.formGroup.get('cookbookid').markAsUntouched();
      this.formGroup.get('documents').setValue([]);
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error.message : 'There was an error importing this item';
      this.snackBar.open(errorMessage, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

}
