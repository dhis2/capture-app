---
title: Developer details (Form Field Plugins)
sidebar_label: Developer details
id: developer-details
---

A form field plugin runs in a sandboxed environment, meaning it can only read and write data that it's been configured to have access to.
If the plugin is given access to a field, all relevant values, metadata, and rules engine output for that field is provided.
Also the context about the application state is provided, mainly if the plugin is in view or edit mode, or if the form has been attempted to be submitted.

If a plugin tries to update a field that it has not been given access to, an appropriate error message will be displayed in the console and the value is not updated.

All field keys the plugin sees (in `fieldsMetadata`, `values`, `errors` and `warnings`) and the `fieldId` it passes to `setFieldValue` are the **aliases** configured for the plugin (`IdFromPlugin` in the field map), not the IDs of the data elements or attributes. The field metadata passed to the plugin does not include the underlying `id`.

### Updating values from the plugin

To update values from the plugin, you can use the `setFieldValue` function that is passed as a prop to the plugin.

```ts
setFieldValue({
    fieldId: 'pluginAlias', // The alias of the field you want to update. This is the alias you have configured in the Tracker configurator app.
    value: 'myValue',
});
```

#### Expected value types

The `setFieldValue` function expects different value types depending on the element type. Below is a reference table of the expected value formats:

| Element Type | Value Type | Example |
|-------------|------------|---------|
| `TEXT`, `LONG_TEXT` | `string` | `"John Doe"` |
| `MULTI_TEXT` | `string` (comma-separated option codes) | `"code1,code2"` |
| `NUMBER`, `INTEGER`, `INTEGER_POSITIVE`, `INTEGER_NEGATIVE`, `INTEGER_ZERO_OR_POSITIVE`, `PERCENTAGE` | `string` | `"42"` |
| `NUMBER_RANGE`, `INTEGER_RANGE`, `INTEGER_POSITIVE_RANGE`, `INTEGER_NEGATIVE_RANGE`, `INTEGER_ZERO_OR_POSITIVE_RANGE`, `PERCENTAGE_RANGE` | `{ from: string, to: string }` | `{ from: "10", to: "20" }` |
| `DATE` | `string` (`YYYY-MM-DD`) | `"2024-01-15"` |
| `DATE_RANGE` | `{ from: string, to: string }` | `{ from: "2024-01-01", to: "2024-12-31" }` |
| `DATETIME` | `{ date: string, time: string }` | `{ date: "2024-01-15", time: "10:30" }` |
| `DATETIME_RANGE` | `{ from: { date: string, time: string }, to: { date: string, time: string } }` | `{ from: { date: "2024-01-01", time: "08:00" }, to: { date: "2024-01-02", time: "14:30" } }` |
| `TIME` | `string` (HH:mm) | `"14:30"` |
| `TIME_RANGE` | `{ from: string, to: string }` | `{ from: "08:00", to: "14:30" }` |
| `BOOLEAN` | `'true' \| 'false'` (string, not boolean) | `'true'` |
| `TRUE_ONLY` | `'true'` (string, not boolean) | `'true'` |
| `PHONE_NUMBER`, `EMAIL`, `URL`, `USERNAME` | `string` | `"user@example.com"` |
| `AGE` | `{ date: string }` | `{ date: "1990-05-15" }` |
| `COORDINATE` | `{ latitude: number, longitude: number }` | `{ latitude: 40.7128, longitude: -74.0060 }` |
| `POLYGON` | `Array<Array<Array<number>>>` | `[[[30, 10], [40, 40], [20, 40], [30, 10]]]` |
| `FILE_RESOURCE` | `{ value: string, name: string, url?: string }` | `{ value: "fileId123", name: "doc.pdf" }` |
| `IMAGE` | `{ value: string, name: string, url?: string, previewUrl?: string }` | `{ value: "imgId456", name: "photo.jpg" }` |
| `ORGANISATION_UNIT` | `{ id: string }` | `{ id: "orgUnitId" }` |

**Common examples:**

```ts
// Text field
setFieldValue({ fieldId: 'firstName', value: 'John' });

// Number field
setFieldValue({ fieldId: 'age', value: '25' });

// Date field
setFieldValue({ fieldId: 'birthDate', value: '1990-05-15' });

// Image field
setFieldValue({
    fieldId: 'photo',
    value: { value: 'fileResourceId', name: 'photo.jpg' }
});

// Coordinate field
setFieldValue({
    fieldId: 'location',
    value: { latitude: 40.7128, longitude: -74.0060 }
});

// With validation options
setFieldValue({
    fieldId: 'email',
    value: 'user@example.com',
    options: { touched: true }
});
```

### Updating context values

You can also update context values from the plugin using the `setContextFieldValue` function that is passed as a prop to the plugin.
Context values are values that explains the context of the data, such as the org unit, the geometry, the date of the event, or the date of enrollment.
Only context fields that exist in the current form can be set, and `setContextFieldValue` does not take an `options` argument.

```ts
setContextFieldValue({
    fieldId: 'occurredAt', // The context field you want to update. (orgUnit, occurredAt, enrolledAt, scheduledAt, geometry)
    value: '2022-01-01',
});
```

The `orgUnit` value is an object, not an id: `{ id: string, name: string, path?: string }` (`id` and `name` are required). `props.values.orgUnit` has the same shape.

### Props

The props that a form field plugin can expect are as follows:

```ts
type Icon = {
    name?: string;
    color?: string;
}

type Option = {
    code: string;
    value: string | number | boolean;
    text: string;
    description?: string;
    icon?: Icon;
    attributes?: Record<string, any>;
}

type OptionSet = {
    options: Option[];
    inputType: 'dropdown' | 'verticalRadiobuttons' | 'horizontalRadiobuttons';
    viewType?: 'ICON' | 'ICON_WITH_COLOR';
    emptyText?: string;
    attributes?: Record<string, any>;
}

type Unique = {
    generatable: boolean;
    scope: 'entireSystem' | 'organisationUnit';
}

type fieldsMetadata = {
    name: string;
    shortName: string;
    code: string;
    formName: string;
    disabled: boolean;
    compulsory: boolean;
    description: string;
    type: string;
    displayInForms: boolean;
    displayInReports: boolean;
    optionSet?: OptionSet;
    icon?: Icon;
    unique?: Unique;
    searchable?: boolean;
    url?: string;
    attributes?: Record<string, any>;
    inherit?: boolean;
    minCharactersToSearch?: number;
    searchOperator?: string;
    allowFutureDate?: boolean;
}

type FieldValueOptions = {
    valid?: boolean,
    touched?: boolean,
    error?: string,
}

export type SetFieldValueProps = {
    fieldId: string,
    value: any,
    options?: FieldValueOptions,
}

type SetContextFieldValueProps = {
    fieldId: 'orgUnit' | 'geometry' | 'occurredAt' | 'enrolledAt' | 'scheduledAt'
    value: any,
}

export type IFormFieldPluginProps = {
    ownerOrgUnitId: string | undefined;
    orgUnitId: string | undefined; // Deprecated, see "Org units" below
    programId: string | undefined;
    programStageId: string | undefined;
    enrollmentId: string | undefined;
    eventId: string | undefined;
    teiId: string | undefined;
    values: Record<string, any>;
    errors: Record<string, string[]>;
    warnings: Record<string, string[]>;
    fieldsMetadata: Record<string, fieldsMetadata>;
    viewMode: boolean;
    formSubmitted: boolean;
    setFieldValue: (values: SetFieldValueProps) => void;
    setContextFieldValue: (values: SetContextFieldValueProps) => void;
}
```

### Org units

A plugin can read two different org units:

- **`props.ownerOrgUnitId`** — the enrollment owner. On tracker, this is where the TEI currently belongs; it can be changed by a transfer. Undefined on event programs and before an enrollment exists.
- **`props.values.orgUnit`** — the org unit set in the form itself (the widget value). This is the org unit the record will be saved under.

Both exist because an enrollment can be owned by one org unit while its events happen in another. Use `ownerOrgUnitId` when you need the TEI's home; use `values.orgUnit?.id` when you need the current form value.

:::warning Deprecated
`props.orgUnitId` is deprecated and will be removed in a future major version. It is the org unit selected in the top bar, which is the user's working context and not a form value:

| | `props.orgUnitId` (deprecated) | `props.values.orgUnit` |
|---|---|---|
| What it is | The org unit selected in the top bar | The org unit set in the form |
| Shape | An id | `{ id, name, path }` |
| Follows the form's org unit field | No | Yes |
| Is the org unit the record is saved under | Not necessarily | Yes |
| Can be undefined | Yes, when no org unit is selected in the top bar | Yes, until the user has set an org unit in the form |
:::

### What each page exposes

The registration forms opened from the relationships widget expose the same as the matching **Register TEI** or **Register and enroll** row.

Context ids:

| Page | `ownerOrgUnitId` | `programId` | `programStageId` | `enrollmentId` | `eventId` | `teiId` |
|---|---|---|---|---|---|---|
| **Register TEI** (no program) | — | — | — | — | — | — |
| **Register and enroll** | — | ✓ | — | — | — | ✓ (when enrolling an existing TEI) |
| **Edit profile** | ✓ | ✓ | — | ✓ | — | ✓ |
| **Add event** (enrollment dashboard) | ✓ | ✓ | ✓ | ✓ | — | ✓ |
| **Edit/view event** (enrollment dashboard) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **New event** (event program) | — | ✓ | ✓ | — | — | — |
| **Edit/view event** (event program) | — | ✓ | ✓ | — | ✓ | — |

Form values (`props.values.*`):

| Page | `orgUnit` | `enrolledAt` | `occurredAt` | `scheduledAt` | `geometry` |
|---|---|---|---|---|---|
| **Register TEI** (no program) | ✓ | — | — | — | — |
| **Register and enroll** | ✓ | ✓ | ✓ (if program has an incident date) | — | ✓ (if form has geometry) |
| **Edit profile** | ✓ (the owner org unit, read-only) | ✓ | ✓ (if program has an incident date) | — | ✓ (if enrollment has geometry) |
| **Add event** (enrollment dashboard) | ✓ | — | ✓ | — | ✓ (if form has geometry) |
| **Edit/view event** (enrollment dashboard) | ✓ | — | ✓ | ✓ (if event was ever scheduled) | ✓ (if form has geometry) |
| **New event** (event program) | ✓ | — | ✓ | — | ✓ (if form has geometry) |
| **Edit/view event** (event program) | ✓ | — | ✓ | — | ✓ (if form has geometry) |
