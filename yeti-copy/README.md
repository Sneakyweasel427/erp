# Yeti
## Build Status (only for testing): 
#### Development: [https://step-up-today.netlify.app/](https://step-up-today.netlify.app/)
[![Netlify Status](https://api.netlify.com/api/v1/badges/f9439f03-810c-4efb-97b7-199092e495bf/deploy-status?branch=development)](https://app.netlify.com/sites/step-up-today/deploys)
#### Global Views: [https://release-globalviews--step-up-today.netlify.app/](https://release-globalviews--step-up-today.netlify.app/)
[![Netlify Status](https://api.netlify.com/api/v1/badges/f9439f03-810c-4efb-97b7-199092e495bf/deploy-status?branch=release/globalviews)](https://app.netlify.com/sites/step-up-today/deploys)
#### Prestige Arts & Trends: [https://release-prestige-arts--step-up-today.netlify.app/](https://release-prestige-arts--step-up-today.netlify.app/)
[![Netlify Status](https://api.netlify.com/api/v1/badges/f9439f03-810c-4efb-97b7-199092e495bf/deploy-status?branch=release/prestige-arts)](https://app.netlify.com/sites/step-up-today/deploys)

### Other branches:
For any other branch there is a custom link with the build and it will have the following pattern:

`https://{{ BRANCH_NAME }}--step-up-today.netlify.app/`

For example:
<pre>
Branch name: bugfix/YETI-120-testing
Build url: https://bugfix-YETI-120-testing--step-up-today.netlify.app/
</pre>

## Development

Output for `ng version`

<pre>
Angular CLI: 13.3.0
Node: 16.10.0
Package Manager: npm 7.24.0
OS: darwin x64

Angular: 13.3.0
... animations, cli, common, compiler, compiler-cli, core, forms
... language-service, platform-browser, platform-browser-dynamic
... router

Package                         Version
---------------------------------------------------------
@angular-devkit/architect       0.1303.0
@angular-devkit/build-angular   13.3.0
@angular-devkit/core            13.3.0
@angular-devkit/schematics      13.3.0
@angular/cdk                    13.3.1
@angular/flex-layout            13.0.0-beta.38
@angular/material               13.3.1
@schematics/angular             13.3.0
rxjs                            7.4.0
typescript                      4.5.5
</pre>

## Project architecture & structure

1. `app.module.ts`
* Imports the custom module `app-routing.module.ts` which is responsible for declaring the main routes in this application. Each route will lazy load one `feature module` in a component (`full.component.ts` or `blank.component.ts`). `full.component.ts` is used when sidebar and header should be visible. `blank.component.ts` will omit header and sidebar (e.g. login page).
* Each `feature module` (e.g. `inventory.module.ts`) have `child module`s for each route (e.g. `items-list.module.ts`).      
<pre>
`app.module.ts`
____`inventory.module.ts` 
________`items-list.module.ts` 
________`items-details.module.ts` 
____________`item-info.component.ts`
____`customers.module.ts` 
________`customers-list.module.ts` 
</pre> 

2. Shared components and entities
Each `feature module` has at least one `child module` responsible with listing (e.g. `items-list.module.ts`, `customers-list.module.ts` etc) where most of the times the most important element rendered is a table. This project has a particular approach when dealing with listing logic. There are two important things in this context: 
* `collection.model.ts` 
  Contains information about the table data (table items, current page, total items etc)
* `collection.component.ts`
  Used in the `child module` (e.g `items-list.module.ts`), responsible for rendering a table with filters. Some inputs that this component accepts: `collection` (Instance of a `collection.model.ts`), `displayedColumns` (Columns to display in the listing table) etc.
  You can use this component and build the listing table only by providing the required inputs.
 

## Icons and Fonts
Material icons are the standard icons used. However, there are situation when custom icons should be added/used. Custom icons are declared in src/assets/fonts and src/assets/icomoon.scss. To easily add/edit custom icons please follow the steps:
1. Go to https://icomoon.io/app/
2. Import icomoon project file (src/assets/fonts/selection.json) at https://icomoon.io/app/#/projects
3. Load the project and check the "Selection" tab, you can edit/add new icons here
4. Check "Generate Font" tab to extract the newly updated fonts/icons and overwrite src/assets/fonts files with the exported ones and also update iconmoon.scss with the exported style.css.
