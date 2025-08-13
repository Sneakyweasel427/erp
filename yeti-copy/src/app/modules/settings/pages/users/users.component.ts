import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { forkJoin } from 'rxjs';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { LayoutService } from 'src/app/layout/layout.service';
import { UsersService } from '../../services';
import { UserModel, SettingsModel } from '../../models';
import { SaleRepModel} from '../../../customers/models';
import { SalesRepsService } from '../../../customers/services';
import { ConfirmActionComponent } from '../../../../shared/components/confirm-action/confirm-action.component';
import { CollectionComponent, CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { CollectionFilterDetails, FILTER_TYPE_MULTI_SELECT } from '../../../../shared/components/collection/filters/filters.component';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { PrintService } from 'src/app/modules/print/services/print.service';

@Component({
  selector: 'app-users-page',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit, OnDestroy {

  @ViewChild(CollectionComponent) listComponent: CollectionComponent<UserModel>;

  // Collection details
  collection: CollectionHandler<UserModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];
  searchComponent: CollectionSearchControl;

  // Dependencies
  saleReps: SaleRepModel[];
  userTypes: string[];

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  pageReady: boolean;
  downloading: boolean;

  constructor(private usersService: UsersService, private salesRepsService: SalesRepsService, private dialog: MatDialog, private router: Router, private snackBar: MatSnackBar,
              private layoutService: LayoutService, private route: ActivatedRoute, private printService: PrintService) { }

  ngOnInit(): void {
    this.layoutService.setPageDetails({
      createButton: { label: 'New User', callback: () => this.router.navigate(['/', 'settings', 'users', 'create']) },
      searchInput: {
        placeholder: 'Search for users'
      }
    });

    this.collection = this.usersService.getCollectionHandler();
    this.searchComponent = this.layoutService.searchComponent;

    forkJoin([
      this.salesRepsService.getSalesReps().toPromise().then((reps: SaleRepModel[]) => this.saleReps = reps),
      this.usersService.getUserSettings().toPromise().then((settings: SettingsModel) => this.userTypes = settings.usertype),
      this.usersService.getStats().toPromise().then((stats => this.tabs = stats))
    ]).subscribe(() => {
      this.filters = this.getFilters();
      this.pageReady = true;
    });
  }

  ngOnDestroy() {
    this.searchComponent.setSearch(null);
  }

  updatePageTitle() {
    if (this.collection.getSearch()) {
      this.layoutService.setPageTitle(`Your search results for: '${this.collection.getSearch()}'`);
    } else {
      this.layoutService.setPageTitle('Users');
    }
  }

  updateTabs(filter: string, search: string) {
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.usersService.getStats(filter, search).toPromise().then((stats) => {
        this.tabs = stats;

        if (search) {
          const firstTab = this.tabs.find(tab => tab.count > 0);
          if (firstTab && firstTab !== this.tabs[0]) {
            this.router.navigate(['.'], { queryParams: { f__tab: firstTab.name }, queryParamsHandling: 'merge', relativeTo: this.route } );
          }
        }
      });

      this.currentFilter = filter;
      this.currentSearch = search;
    }
  }

  goToItem(event, id: string) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/settings/users/' + id, '_blank');
      } else {
        this.router.navigate(['settings', 'users', id], {});
      }
    }
  }

  getLastLogin(user: UserModel) {
    if (user.sessions && user.sessions.length > 0) {
      return user.sessions.sort((a, b) => a.createdAt - b.createdAt)[user.sessions.length - 1].createdAt;
    } else {
      return null;
    }
  }

  private getFilters(): CollectionFilterDetails[] {
    return [
      {
        name: 'type',
        label: 'Type',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: false,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['type in {{value}}'],
        input: {
          placeholder: 'Type'
        },
        options: this.userTypes.map((userType: string) => ({label: `${userType}`, value: userType}))
      },
      {
        name: 'repCode',
        label: 'Rep. Code',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['repcode in {{value}}'],
        input: {
          placeholder: 'Sales Rep'
        },
        options: this.saleReps.map((saleRep: SaleRepModel) => ({label: `${saleRep.firstname} ${saleRep.lastname}`, value: saleRep._id})).sort((a, b) => a.label.localeCompare(b.label))
      },
      {
        name: 'subRepCode',
        label: 'Subrep. Code',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['subrepcode in {{value}}'],
        input: {
          placeholder: 'Sales Rep'
        },
        options: this.saleReps.map((saleRep: SaleRepModel) => ({label: `${saleRep.firstname} ${saleRep.lastname}`, value: saleRep._id})).sort((a, b) => a.label.localeCompare(b.label))
      }
    ].sort((a, b) => a.label.localeCompare(b.label));
  }

  openUserDeleteModal(user: UserModel) {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      disableClose: true,
      data: {
        header: 'Delete user',
        pattern: 'delete',
        patternLabel: `Type "delete" to delete the user account for ${user.name}`
      }
    });

    dialogRef.afterClosed().toPromise().then((confirmed: boolean) => {
      if (confirmed) {
        this.listComponent.setLoadingState(true);
        this.usersService.deleteUser( user._id ).toPromise()
          .then(() => {
              this.listComponent.request();
              this.snackBar.open(`The user account for ${ user.name } was deleted successfully.`, null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
            }
          )
          .catch((res: any) => this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] }));
      }
    });
  }

  onExport(){
    this.downloading = true;
    const url = this.router.createUrlTree(['exports/users'], { queryParams:  { f: this.currentFilter, s: this.currentSearch } });
    this.printService.downloadFile(url.toString()).finally(() =>  this.downloading = false);
  }

}
