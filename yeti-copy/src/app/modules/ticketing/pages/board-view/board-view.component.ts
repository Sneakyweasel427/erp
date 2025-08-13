import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute, ParamMap } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CdkDragDrop, CdkDragStart } from '@angular/cdk/drag-drop';
import { delayWhen, tap } from 'rxjs/operators';
import { forkJoin, of, Subject, Subscription } from 'rxjs';
import intersection from 'ramda/es/intersection';
import isNil from 'ramda/es/isNil';
import isEmpty from 'ramda/es/isEmpty';

import { BoardsService } from '../../services/boards.service';
import { StacksService } from '../../services/stacks.service';
import { TicketsService } from '../../services/tickets.service';
import { UsersService } from 'src/app/modules/settings/services/users.service';
import { BoardModel } from '../../models/board.model';
import { UserModel } from 'src/app/modules/settings/models/user.model';
import { TicketCreateComponent } from '../../components/ticket-create/ticket-create.component';
import { StackModel } from '../../models/stack.model';
import { TicketModel } from '../../models/ticket.model';
import { TicketAssignUsersComponent } from './ticket-assign-users/ticket-assign-users.component';
import { HttpErrorResponse } from '@angular/common/http';
import { LayoutService } from 'src/app/layout/layout.service';
import { SKELETHON_COLUMN_TYPE, SkelethonConfig } from 'src/app/shared/components/skelethon/skelethon.component';
import { AccountService } from 'src/app/modules/account/services/account.service';


@Component({
  selector: 'app-ticketing-board-view',
  templateUrl: './board-view.component.html',
  styleUrls: ['./board-view.component.scss']
})
export class BoardViewComponent implements OnInit, OnDestroy {

  boards: BoardModel[];
  users: UserModel[];
  stacks: StackModel[];
  tickets: TicketModel[];

  stream: Subscription;
  filters = { board: [], assignedto: [], priority: []};
  sorting = { property: null, direction: null, value: null };
  pageReady = false;

  assignedUser: string;

  loading: boolean;

  headerSkeleton: SkelethonConfig;
  columnSkeleton: SkelethonConfig;
  columnHeaderSkeleton: SkelethonConfig;
  columnBottomSkeleton: SkelethonConfig;

  private _delayValue: boolean;
  private _delaySubject: Subject<boolean | void> = new Subject();
  private _paramsSubs: Subscription;

  constructor(private accountService: AccountService, private boardsService: BoardsService, private stacksService: StacksService, private ticketsService: TicketsService, private layoutService: LayoutService,
              private usersService: UsersService, public dialog: MatDialog, private matSnackbar: MatSnackBar, private router: Router, private route: ActivatedRoute) { }

  ngOnInit() {
    this.loading = true;

    this.prepareSkeleton();

    this.layoutService.setPageDetails({
      pageTitle: 'Ticketing Board',
      createButton: { label: 'Create Ticket', callback: () => this.dialog.open(TicketCreateComponent, { disableClose: true }) },
      searchInput: {
        placeholder: 'Search for tickets',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'ticketing', 'search', value]); } }).bind(this)
      }
    });

    this._paramsSubs = this.route.queryParamMap.subscribe(this.onQueryParamsChange.bind(this));

    forkJoin([
      this.boardsService.findBoards(),
      this.usersService.findUserAccounts(),
      this.stacksService.findStacks(),
      this.ticketsService.findTickets()
    ]).subscribe(([boards, users, stacks, tickets]) => {
      this.boards = boards;
      this.users = users;
      this.stacks = stacks;
      this.tickets = tickets;

      this.stream = this.ticketsService.getEventListener().pipe(
        delayWhen(() => this._delayValue ? this._delaySubject : of()),
        tap(() => this.delayEvents(true)),
        delayWhen((message) => this.onEventMessage(message)),
        tap(() => this.delayEvents(false)),
      ).subscribe(_ => null, error => this.onListenerError(error));

      this.pageReady = true;
      this.loading = false;
    });
  }

  ngOnDestroy() {
    this.stream.unsubscribe();
    this._paramsSubs.unsubscribe();
  }

  prepareSkeleton() {
    this.headerSkeleton = {
      columnClass: 'p-1',
      rowClass: 'mx-2 mb-1 justify-content-start',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-36' }] },
      ]
    };

    this.columnSkeleton = {
      columnClass: 'p-1',
      rowClass: 'mx-2 mb-2 justify-content-between',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-24' }, {type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-4'}] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-24' }, {type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-4'}] },
      ]
    };

    this.columnHeaderSkeleton = {
      columnClass: 'p-1',
      rowClass: 'mx-2 mb-1 justify-content-center',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-24' }] },
      ]
    };

    this.columnBottomSkeleton = {
      columnClass: 'p-1',
      rowClass: 'mx-2 mb-0 justify-content-between mt-2',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-24' }, {type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-4'}] },
      ]
    };
  }

  delayEvents(value: boolean) {
    this._delayValue = value;
    if (!value) { this._delaySubject.next(); }
  }

  onEventMessage(message) {
    let response: Observable<any> = of(null);

    switch(message.event) {
      case 'create':
        response = this.ticketsService.getTicket(message.documentId).pipe(
          tap((_ticket) => this.tickets.push(_ticket))
        );
        break;
      case 'update':
        response = this.ticketsService.getTicket(message.documentId).pipe(
          tap((_ticket) => {
            const ticket = this.tickets.find((el: TicketModel) => el._id === message.documentId);

            if (_ticket.archived && !!ticket) {
              this.tickets.splice(this.tickets.findIndex((el: TicketModel) => el._id === message.documentId), 1);
            } else if (ticket) {
              ticket.hydrate(_ticket.extract());
            } else { this.tickets.push(_ticket); }
          })
        );
        break;
      case 'delete':
        this.tickets.splice(this.tickets.findIndex((el: TicketModel) => el._id === message.documentId), 1);
        break;
    }

    return response;
  }

  onListenerError(error) {
    this.matSnackbar.open('Error getting live updates. Please refresh your page.', '', { panelClass: ['bg-danger', 'text-white'] });
  }

  getStackTickets(stack: StackModel, tickets: TicketModel[]) {
    return tickets.filter((ticket) => ticket.stack === stack._id);
  }

  onDragStarted(event: CdkDragStart<TicketModel>) {
    this.delayEvents(true);
  }

  onTicketDrop(event: CdkDragDrop<TicketModel>) {
    if (event.previousContainer.id === event.container.id && event.previousIndex === event.currentIndex) {
      this.delayEvents(false);
      return;
    }

    const ticket: TicketModel = event.item.data;
    const previusAssigedTo: TicketModel['assignedto'] = ticket.assignedto;

    ticket.stack = event.container.id;
    ticket.index = event.currentIndex;

    this.checkForAssignedUsers(ticket).then((assignedto: TicketModel['assignedto']) => {
      ticket.assignedto = assignedto;
    }).then(() => {
      return this.ticketsService.updateTicket(ticket).toPromise();
    }).catch((error) => {
      ticket.stack = event.previousContainer.id;
      ticket.index = event.previousIndex;
      ticket.assignedto = previusAssigedTo;

      if (error instanceof HttpErrorResponse) {
        this.matSnackbar.open('Ticket was moved back because an error occurred. Please try again.', '', { duration: 3000, panelClass: ['bg-danger', 'text-white'] });
      }
    }).finally(() => {
      this.delayEvents(false);
    });
  }

  checkForAssignedUsers(ticket: TicketModel): Promise<TicketModel['assignedto']> {
    if (ticket.assignedto.length > 0) { return Promise.resolve(ticket.assignedto); }
    else {
      const dialog = this.dialog.open(TicketAssignUsersComponent, {
        disableClose: true,
        data: {
          users: this.users
        }
      });
      return dialog.afterClosed().pipe(
        tap((data) => {
          if (!data) { throw new Error('Ticket not assigned'); }
        })
      ).toPromise();
    }
  }

  applyFilters(ticket: TicketModel) {
    // custom filter to show only available boards for this user
    if (!this.accountService.getCurrentAccount().boards.filter((val => ticket.board.includes(val))).length) { return false; }

    if (!!this.filters.board.length && !this.filters.board.filter((val => ticket.board.includes(val))).length) { return false; }
    if (!!this.filters.assignedto.length && !intersection(this.filters.assignedto, ticket.assignedto.map((value) => value.userid)).length) { return false; }
    if (!!this.filters.priority.length && !this.filters.priority.includes(ticket.priority)) { return false; }

    return true;
  }

  updateQueryParams() {
    const queryParams = {};

    // update filters
    for (const [key, value] of Object.entries(this.filters)) {
      if (!isNil(value) && !isEmpty(value)) {
        queryParams[key] = value.join(',');
      }
    }

    // update sorting
    if (!isNil(this.sorting.value) && !isEmpty(this.sorting.value)) { queryParams['sort'] = this.sorting.value; }

    return this.router.navigate([], { queryParams });
  }

  onQueryParamsChange(queryParams: ParamMap) {
    // load filters
    for (const key of Object.keys(this.filters)) {
      if (queryParams.has(key) && !isEmpty(queryParams.get(key))) {
        this.filters[key] = queryParams.get(key).split(',');
      } else {
        this.filters[key] = [];
      }
    }

    // load sorting
    if (queryParams.has('sort') && !isEmpty(queryParams.get('sort'))) {
      this.sorting.value = queryParams.get('sort');
    } else {
      this.sorting.value = 'latestActivity:desc';
    }
    const [property, direction] = this.sorting.value.split(':');
    this.sorting.property = property;
    this.sorting.direction = direction;
  }

  returnUserName(value: string) {

    if ( value === undefined ) {
      return '';
    }

    const userId = value.toString();
    const selectedUser = this.users.find((user: UserModel) => user._id === userId);

    this.assignedUser = selectedUser.name;
    return this.assignedUser;
  }
}
