---
title: Developer details (Enrollment Plugins)
sidebar_label: Developer details
id: developer-details
---

Here are some details for developers who want to develop an enrollment plugin for the DHIS2 Capture app.

An enrollment plugin does not by default have access to any data or metadata. It is up to the plugin to request the data it needs from the DHIS2 API.
We do however provide all the necessary IDs and context details for the plugin to build its own business logic.

### Navigate the user

To navigate the user to a different page, you can use the `navigate` function that is passed as a prop to the plugin.

```ts
navigate('/path/to/page');
```

`navigate` pushes a route within the Capture app, for example `/enrollment?enrollmentId=${enrollmentId}`, and scrolls to the top of the page. Pass `false` as a second argument to keep the scroll position. Use `navigate` rather than changing `window.location`, since the plugin is rendered in an iframe.

### Sizing

The plugin's width is set to the width of the column it is placed in, and its height follows its content. Avoid fixed heights and `100vh`, and design for both the narrower right column and the wider left column.

### Props

These are the props that an enrollment plugin can expect:

```ts
type EnrollmentPluginProps = {
    enrollmentId: string;
    teiId: string;
    ownerOrgUnitId: string;
    orgUnitId?: string; // Deprecated, see below
    programId?: string;
    programStageId?: string; // set on the add event and edit event pages
    eventId?: string; // set on the edit event page
    navigate: (path: string, scrollToTop?: boolean) => void;
}
```

`ownerOrgUnitId` is the enrollment owner, where the tracked entity currently belongs. It changes when the tracked entity is transferred.

:::warning Deprecated
`orgUnitId` is deprecated and will be removed in a future major version. It is the org unit selected in the top bar, which is the user's working context and not necessarily the org unit of the enrollment. It can be undefined. Use `ownerOrgUnitId` instead.
:::
