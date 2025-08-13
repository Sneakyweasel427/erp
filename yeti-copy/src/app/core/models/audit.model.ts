export interface Audit {
    created: {
        by: AuditUser;
        date: AuditDate;
    };
    updated: {
        by: AuditUser;
        date: AuditDate;
    };
}

export interface AuditDate {
    absolute: string;
    datetime: string;
    timestamp: number;
}

export interface AuditUser {
    id: string;
    user: string;
}
