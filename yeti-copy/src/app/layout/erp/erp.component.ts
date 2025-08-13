import { Component, OnInit } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { style, animate, transition, trigger } from '@angular/animations';

import { NavItem } from '../components/sidebar/nav-item.interface';
import { LayoutService, LayoutSettings, MainMenuChangeEvent, NotificationsPanel, TimelinePanel } from '../layout.service';
import { AuthService } from 'src/app/core/services';

@Component({
  selector: 'app-erp-layout',
  templateUrl: './erp.component.html',
  styleUrls: ['./erp.component.scss'],
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate(300, style({ opacity: 1 }))
      ]),
      transition(':leave', [
        animate(300, style({ opacity: 0 }))
      ])
    ])
  ]
})
export class ErpLayouComponent implements OnInit {

  navItems: NavItem[];
  appsList: { active: { [k: string]: any }[], future: { [k: string]: any }[] };

  isMenuCollapsed: boolean;

  timelinePanel: TimelinePanel;
  notificationsPanel: NotificationsPanel;

  constructor(private layoutService: LayoutService, private matIconRegistry: MatIconRegistry, private domSanitizer: DomSanitizer, private authService: AuthService) { }

  ngOnInit() {
    this.appsList = this.prepareAppsList();
    this.navItems = this.prepareMenuItems();

    this.matIconRegistry.addSvgIcon('erpLogo', this.domSanitizer.bypassSecurityTrustResourceUrl('../assets/img/icons/erp_logo.svg'));
    this.matIconRegistry.addSvgIcon('exportIcon', this.domSanitizer.bypassSecurityTrustResourceUrl('../assets/img/icons/excel_export.svg'));

    this.layoutService.changes.subscribe((changes: Partial<LayoutSettings>) => {
      if ('timelinePanel' in changes) { this.timelinePanel = changes.timelinePanel; }
      if ('notificationsPanel' in changes) { this.notificationsPanel = changes.notificationsPanel; }
    });

    this.layoutService.setMainMenu({ toggle: true });
    this.layoutService.mainMenuChange.subscribe((event: MainMenuChangeEvent) => {
      if (typeof event.collapsed === 'boolean') {
        this.isMenuCollapsed = event.collapsed;
      }
    });
  }

  private prepareMenuItems() {
    return [
      {
        text: 'Dashboard',
        icon: 'dashboard',
        link: ['/dashboard'],
        permissions: []
      },
      {
        text: 'Customers',
        icon: 'people_alt',
        link: ['/customers'],
        permissions: ['customers.methods.read'],
        children: [
          {
            text: 'Customers',
            link: ['/customers/customers'],
            permissions: ['customers.methods.read'],
          },
          {
            text: 'Statements',
            link: ['/customers/statements'],
            permissions: ['customers.properties.stats.amtbaldue.read'],
          },
          {
            text: 'Aging',
            link: ['/customers/aging'],
            permissions: ['invoices.methods.read'],
          },
          {
            text: 'Exemptions',
            link: ['/exemptions/list'],
            permissions: ['exemptions.methods.read']
          },
          {
            text: 'Reports',
            link: ['/customers/reports', { m: 'customers' }],
            permissions: ['reports.methods.read']
          }
        ]
      },
      {
        text: 'Leads',
        icon: 'person',
        link: ['/leads'],
        permissions: ['leads.methods.read'],
        children: [
          {
            text: 'Leads',
            link: ['/leads'],
            permissions: ['leads.methods.read'],
          }
        ]
      },
      {
        text: 'Sales',
        icon: 'shopping_cart',
        link: ['/sales'],
        permissions: ['orders.methods.read'],
        children: [
          {
            text: 'Orders & Quotes',
            link: ['/sales/orders'],
            permissions: ['orders.methods.read'],
          },
          {
            text: 'Drafts',
            link: ['/sales/drafts'],
            permissions: ['orders-drafts.methods.read'],
          },
          {
            text: 'Projects',
            link: ['/sales/projects'],
            permissions: ['projects.methods.read'],
          },
          {
            text: 'Reports',
            link: ['/sales/reports', { m: 'sales' }],
            permissions: ['reports.methods.read']
          }
        ]
      },
      {
        text: 'Receivables',
        icon: 'receipt',
        link: ['/receivables'],
        permissions: ['invoices.methods.read'],
        children: [
          {
            text: 'Invoices',
            link: ['/receivables/invoices'],
            permissions: ['invoices.methods.read'],
          },
          {
            text: 'Credits',
            link: ['/receivables/credits'],
            permissions: ['credits.methods.read']
          },
          {
            text: 'Receipts',
            link: ['/receivables/receipts'],
            permissions: ['receipts.methods.read']
          },
          {
            text: 'Reports',
            link: ['/receivables/reports', { m: 'receivables' }],
            permissions: ['reports.methods.read']
          }
        ]
      },
      {
        text: 'Inventory',
        icon: 'category',
        link: ['/inventory'],
        permissions: ['items.methods.read'],
        children: [
          {
            text: 'Items',
            link: ['/inventory/items'],
            permissions: ['items.methods.read'],
          },
          {
            text: 'Components',
            link: ['/inventory/components'],
            permissions: ['components.methods.read'],
          },
          {
            text: 'Transfers',
            link: ['/inventory/transfers'],
            permissions: ['transfers.methods.read']
          },
          {
            text: 'Adjustments',
            link: ['/inventory/adjustments'],
            permissions: ['inventory-adjustments.methods.read']
          },
          {
            text: 'Reports',
            link: ['/inventory/reports', { m: 'inventory' }],
            permissions: ['reports.methods.read']
          }
        ]
      },
      {
        text: 'Vendors',
        icon: 'villa',
        link: ['/vendors'],
        permissions: ['vendors.methods.read'],
        children: [
          {
            text: 'Vendors',
            link: ['/vendors'],
            permissions: ['vendors.methods.read'],
          },
          {
            text: 'Statements',
            link: ['/vendors/statements'],
            permissions: ['vendors.properties.stats.read']
          },
          {
            text: 'Aging',
            link: ['/vendors/aging'],
            permissions: ['bills.methods.read', 'bills.properties.amtbaldue.read']
          },
          {
            text: 'Reports',
            link: ['/vendors/reports', { m: 'vendors' }],
            permissions: ['reports.methods.read']
          }
        ]
      },
      {
        text: 'Purchasing',
        icon: 'add_shopping_cart',
        link: ['/purchasing'],
        permissions: ['purchases.methods.read'],
        children: [
          {
            text: 'Requisitions',
            link: ['/purchasing/requisitions'],
            permissions: ['requisitions.methods.read']
          },
          {
            text: 'Purchase Orders',
            link: ['/purchasing/purchase-orders'],
            permissions: ['purchases.methods.read']
          },
          {
            text: 'Commercial Invoices',
            link: ['/purchasing/shipments'],
            permissions: ['poshipments.methods.read']
          },
          {
            text: 'Purchase Receipts',
            link: ['/purchasing/receipts'],
            permissions: ['poreceipts.methods.read']
          },
          {
            text: 'Reports',
            link: ['/payables/reports', { m: 'purchasing' }],
            permissions: ['reports.methods.read']
          }
        ]
      },
      {
        text: 'Production',
        icon: 'factory',
        link: ['/production'],
        permissions: ['production-batch.methods.read'],
        children: [
          {
            text: 'Production batch',
            link: ['/production/'],
            permissions: ['production-batch.methods.read'],
          }
        ]
      },
      {
        text: 'Payables',
        icon: 'monetization_on',
        link: ['/payables/bills-dashboard'],
        permissions: ['bills.methods.read'],
        children: [
          {
            text: 'Bills',
            link: ['/payables/bills'],
            permissions: ['bills.methods.read']
          },
          {
            text: 'Credits',
            link: ['/payables/creditsap'],
            permissions: ['creditsap.methods.read']
          },
          {
            text: 'Payments',
            link: ['/payables/payments'],
            permissions: ['payments.methods.read']
          },
          {
            text: 'Reports',
            link: ['/payables/reports', { m: 'payables' }],
            permissions: ['reports.methods.read']
          }
        ]
      },
      {
        text: 'Warehouse',
        icon: 'warehouse',
        link: ['/warehouse'],
        permissions: ['shipments.methods.read'],
        children: [
          {
            text: 'Shipping',
            link: ['/warehouse/shipping'],
            permissions: ['shipments.methods.read']
          },
          {
            text: 'Reports',
            link: ['/warehouse/reports', { m: 'warehouse' }],
            permissions: ['reports.methods.read']
          }
        ]
      },
      {
        text: 'Banking',
        icon: 'account_balance',
        link: ['/bank/banks'],
        permissions: ['OR','banks.methods.create', 'banks.methods.update'],
        children: [
          {
            text: 'Banks',
            link: ['/bank/banks'],
            permissions: ['banks.methods.read']
          },
          {
            text: 'Bank Transfers',
            link: ['/bank/transfers'],
            permissions: ['bank-transfers.methods.read']
          },
          {
            text: 'Bank Deposits',
            link: ['/bank/deposits'],
            permissions: ['bank-deposits.methods.read']
          },
          {
            text: 'Checks',
            link: ['/bank/checks'],
            permissions: ['checks.methods.read']
          },
          {
            text: 'Reports',
            link: ['/bank/reports', { m: 'bank' }],
            permissions: ['reports.methods.read']
          }
        ]
      },
      {
        text: 'Accounting',
        icon: 'calculate',
        link: ['/gl/accounts'],
        permissions: ['OR','glaccounts.methods.create','glaccounts.methods.update'],
        children: [
          {
            text: 'Chart of Accounts',
            link: ['/gl/accounts'],
            permissions: ['glaccounts.methods.read']
          },
          {
            text: 'Journal',
            link: ['/gl/journal'],
            permissions: ['gljournal.methods.read']
          },
          {
            text: 'Trial Balance',
            link: ['/gl/trial-balance'],
            permissions: ['glaccounts.methods.read']
          },
          {
            text: 'Reports',
            link: ['/gl/reports', { m: 'gl' }],
            permissions: ['reports.methods.read']
          }
        ]
      },
      {
        text: 'Claims & Returns',
        icon: 'description',
        link: ['/claims'],
        permissions: ['claims.methods.read'],
        children: [
          {
            text: 'Claims',
            link: ['/claims'],
            permissions: ['claims.methods.read']
          },
          {
            text: 'Returns',
            link: ['/returns'],
            permissions: ['returns.methods.read']
          }
        ]
      },
      {
        text: 'Settings',
        icon: 'admin_panel_settings',
        link: ['/settings/users'],
        permissions: ['OR', 'users.methods.create', 'exports.methods.create', 'sales-reps.methods.create', 'sales-territories.methods.create'],
        children: [
          {
            text: 'Users',
            link: ['/settings/users'],
            permissions: ['users.methods.create']
          },
          {
            text: 'Import/Export',
            link: ['/settings/import-export'],
            permissions: ['exports.methods.create']
          },
          {
            text: 'Sales Reps',
            link: ['/settings/sales-reps'],
            permissions: ['sales-reps.methods.create']
          },
          {
            text: 'Sales Territories',
            link: ['/settings/sales-territories'],
            permissions: ['sales-territories.methods.create']
          }
        ]
      },
      {
        text: 'Reports',
        icon: 'insights',
        link: ['/reports'],
        permissions: ['reports.methods.read']
      }
    ];
  }

  private prepareAppsList() {
    const activeApps = [];
    const otherApps = [];

    if (this.authService.isAllowed('tickets.methods.read')) {
      activeApps.push({ name: 'Ticketing System', icon: 'taskManager', url: '/ticketing' });
    } else {
      otherApps.push({ name: 'Ticketing System', icon: 'taskManager', url: 'http://step-up.today' });
    }

    return { active: activeApps, future: otherApps };
  }
}
