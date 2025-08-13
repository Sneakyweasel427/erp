import { Component, Input, OnInit } from '@angular/core';
import { Validators } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { OrderModel, ParticipantModel, ProjectModel } from '../../models';
import { CustomerGroupModel, CustomerModel, PaymentTermModel, SaleRepModel, ShipmentMethodModel, ShipmentOptionModel } from '../../../customers/models';
import { ItemPriceModel } from '../../../inventory/models';
import { UserModel } from '../../../settings/models';
import { LabelValue } from '../../models/order.model';
import { ProjectCreateComponent } from '../../components/project-create/project-create.component';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { ProjectsService } from '../../services';

@Component({
  selector: 'app-order-settings-form',
  templateUrl: './order-settings-form.component.html',
  styleUrls: ['./order-settings-form.component.scss']
})
export class OrderSettingsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<OrderModel>>;
  @Input() shipmentOptions: ShipmentOptionModel[];
  @Input() shipmentMethods: ShipmentMethodModel[];
  @Input() priceLists: ItemPriceModel[];
  @Input() paymentTerms: PaymentTermModel[];
  @Input() originByOptions: LabelValue[];
  @Input() originSourceOptions: LabelValue[];
  @Input() salesReps: SaleRepModel[];
  @Input() users: UserModel[];
  @Input() tags: string[];
  @Input() extraSettingsToggle: boolean;
  @Input() customer: CustomerModel;
  @Input() customerGroups: CustomerGroupModel[];
  @Input() orderTypesList: string[];
  @Input() action: string;

  searchingProjects: boolean;
  projectSearchDialog: MatDialogRef<DialogComponent>;
  projectSearchResults: ProjectModel[];

  today: Date = new Date();

  downloadSources: LabelValue[] = [
    {
      label: 'Brandwise',
      value: 'Brandwise'
    },
    {
      label: 'Stepup',
      value: 'Stepup'
    },
    {
      label: 'Website',
      value: 'Website'
    }
  ];

  constructor(private dialog: MatDialog, private projectsService: ProjectsService, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.formGroup.get('tags').valueChanges.subscribe(() => {
      this.checkTags();
    });
    if (this.originByOptions?.length === 1) {
      this.formGroup.get('tracking.originby').setValue(this.originByOptions[0].value);
      if (this.originByOptions[0].value === 'Sales Rep' || this.originByOptions[0].value === 'In-house' || this.originByOptions[0].value === 'Download' || this.originByOptions[0].value === 'Other') {
        this.formGroup.get('tracking.origindetail').setValidators(Validators.required);
        this.formGroup.get('tracking.origindetail').updateValueAndValidity();
      } else {
        this.formGroup.get('tracking.origindetail').clearValidators();
        this.formGroup.get('tracking.origindetail').updateValueAndValidity();
      }
    }
  }

  mapExtraShippingOptions(shipMethodId: string) {
    const shipmentMenthod = this.shipmentOptions.find(option => option._id === shipMethodId);
    return shipmentMenthod?.options || [];
  }

  mapDatePickerValue(timestamp: number) {
    if (!timestamp) { return; }
    return new Date(timestamp * 1000);
  }

  onDateChanged(controlName: string, value) {
    this.formGroup.get(controlName).setValue(new Date(value).getTime() / 1000);
  }

  onOriginByChanged(value: string) {
    this.formGroup.get('tracking.origindetail').setValue('');
    if (value === 'Sales Rep' || value === 'In-house' || value === 'Download' || value === 'Other') {
      if (value === 'Sales Rep' && this.salesReps.length === 1) {
        this.formGroup.get('tracking.origindetail').setValue(this.salesReps[0]._id);
      }
      if (value === 'In-house' && this.users.length === 1) {
        this.formGroup.get('tracking.origindetail').setValue(this.users[0].name);
      }
      if (value === 'Download' && this.downloadSources.length === 1) {
        this.formGroup.get('tracking.origindetail').setValue(this.downloadSources[0].value);
      }
      this.formGroup.get('tracking.origindetail').setValidators(Validators.required);
      this.formGroup.get('tracking.origindetail').markAsUntouched();
      this.formGroup.get('tracking.origindetail').updateValueAndValidity();
    } else {
      this.formGroup.get('tracking.origindetail').clearValidators();
      this.formGroup.get('tracking.origindetail').updateValueAndValidity();
    }
  }

  onShipMethodChanged(value: string) {
    this.formGroup.get('shipping.options').setValue([]);
  }

  onShippingOptionsChanged(option, add) {
    const currentValue = this.formGroup.get('shipping.options').value as string[];
    if (add) {
      currentValue.push(option);
    } else {
      currentValue.splice(currentValue.indexOf(option), 1);
    }
    this.formGroup.get('shipping.options').setValue(currentValue);
  }

  onShipViaChanged(value: string) {
    const shipvia = this.shipmentMethods.find((x) => x._id === value);
    this.formGroup.get('shipping.shipviadesc').setValue(shipvia?.description);
  }

  onDiscountTypeChanged(value: string) {
    this.formGroup.get('discper').setValue(0);
  }

  checkTags() {
    this.formGroup.get('tags').value.forEach((tag: string, index: number) => {
      const found = this.tags.find((t) => tag.toLowerCase() === t.toLowerCase());
      if (!found) {
        this.formGroup.get('tags').value.splice(index, 1);
      }
    });
  }

  searchProjects(templateRef, searchValue: string) {
    this.searchingProjects = true;
    const collection = this.projectsService.getCollectionHandler().setFilter(`participants.custno eq ${this.customer._id}`).setSearch(searchValue);

    collection.request().then((projects: ProjectModel[]) => {
      if (projects.length === 1) {
        this.selectProject(projects[0]);
      } else {
        this.projectSearchDialog =  this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Select Project',
            content: templateRef
          }
        });
        this.projectSearchResults = projects;
        this.projectSearchDialog.afterClosed().toPromise().then(() => this.projectSearchResults = null);
      }
      this.searchingProjects = false;
    }).catch((res: any) => {
      this.searchingProjects = false;
      this.snackBar.open(res.error.message || 'There was an error', null, { panelClass: ['bg-accent-600', 'text-white'], duration: 6000 });
    });

  }

  removeProject() {
    this.formGroup.get('project.projectno').setValue('');
    this.formGroup.get('project.projectname').setValue('');
  }

  selectProject(project) {
    if (this.projectSearchDialog) {
      this.projectSearchDialog.close();
    }
    this.formGroup.get('project.projectno').setValue(project._id);
    this.formGroup.get('project.projectname').setValue(project.name);
  }

  addNewProject() {
    const participant = new ParticipantModel();
    participant.custno = this.customer._id;
    participant.custname = this.customer.custname;
    participant.salereps = this.customer.salereps;

    const dialogRef = this.dialog.open(ProjectCreateComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      autoFocus: false,
      data: { participant }
    });

    dialogRef.afterClosed().subscribe((newProject) => {
      if (newProject) {
        this.selectProject(newProject);
      }
    });
  }
}
