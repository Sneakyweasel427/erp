export interface NavItem {
    text: string;
    disabled?: boolean;
    selected?: boolean;
    icon?: string;
    permissions?: string[];
    link?: any[];
    children?: Partial<NavItem>[];
}

