import { ActivityModel } from '../../models/activity.model';

export interface DialogData {
    activity: ActivityModel;
    fullscreen?: boolean;
    customerId?: string;
    onMinimize: (activity: ActivityModel) => void;
    onDelete: (activity: ActivityModel) => void;
    onChanges: (activity: ActivityModel) => void;
}
