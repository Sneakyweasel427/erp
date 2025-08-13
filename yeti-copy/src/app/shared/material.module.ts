import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

// angular material
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCardModule } from '@angular/material/card';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatRippleModule,  MAT_RIPPLE_GLOBAL_OPTIONS, RippleGlobalOptions } from '@angular/material/core';
import { MatStepperModule } from '@angular/material/stepper';
import { MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatRadioModule } from '@angular/material/radio';
import { MatMenuModule } from '@angular/material/menu';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatNativeDateModule } from '@angular/material/core';
import { CdkStepperModule } from '@angular/cdk/stepper';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatButtonToggleModule} from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatGridListModule } from '@angular/material/grid-list';

const globalRippleConfig: RippleGlobalOptions = {
    disabled: true
  };
@NgModule({
    declarations: [],
    imports: [
        CommonModule,
        MatSidenavModule,
        MatListModule,
        MatExpansionModule,
        MatToolbarModule,
        MatInputModule,
        MatFormFieldModule,
        MatAutocompleteModule,
        MatIconModule,
        MatButtonModule,
        MatCheckboxModule,
        MatCardModule,
        MatSlideToggleModule,
        MatSelectModule,
        MatChipsModule,
        MatGridListModule,
        MatTableModule,
        MatRippleModule,
        MatStepperModule,
        MatDialogModule,
        MatTabsModule,
        MatProgressSpinnerModule,
        MatTooltipModule,
        MatPaginatorModule,
        MatSortModule,
        MatRadioModule,
        DragDropModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatSnackBarModule,
        MatMenuModule,
        CdkStepperModule,
        MatProgressBarModule,
        MatButtonToggleModule
    ],
    exports: [
        MatSidenavModule,
        MatListModule,
        MatExpansionModule,
        MatToolbarModule,
        MatInputModule,
        MatFormFieldModule,
        MatAutocompleteModule,
        MatIconModule,
        MatButtonModule,
        MatCheckboxModule,
        MatCardModule,
        MatGridListModule,
        MatSlideToggleModule,
        MatSelectModule,
        MatChipsModule,
        MatTableModule,
        MatRippleModule,
        MatStepperModule,
        MatDialogModule,
        MatTabsModule,
        MatProgressSpinnerModule,
        MatTooltipModule,
        MatPaginatorModule,
        MatSortModule,
        MatRadioModule,
        DragDropModule,
        MatDatepickerModule,
        MatSnackBarModule,
        MatMenuModule,
        CdkStepperModule,
        MatProgressBarModule,
        MatButtonToggleModule
    ],
    providers: [
        {provide: MAT_RIPPLE_GLOBAL_OPTIONS, useValue:     globalRippleConfig}
    ]
})
export class MaterialModule { }
