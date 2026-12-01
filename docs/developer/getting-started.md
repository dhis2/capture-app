# Getting started

---
:::warning Experimental feature
The plugin framework is currently an experimental feature and is subject to change.
We are working on improving both the technology and the way you use it. We will provide more documentation and examples as we progress.
:::

:::info Supported versions
The plugin framework is supported in **DHIS2 version 40.5 and later**.
:::

## What are plugins?
Plugins are a way to extend the functionality of our core applications within the DHIS2 ecosystem.
These plugins will act and feel like native widgets / components, and allow you to write custom code that will be injected into the core applications,
without having to fork or maintain a separate version of the app. 

There are currently three types of plugins supported in the Capture app:

| Plugin type | Where it renders | Recommended `pluginType` |
| --- | --- | --- |
| [Form Field Plugins](/docs/capture-plugins/developer/form-field-plugins/introduction) | Inside event and enrollment/registration forms | `CAPTURE_FORM_FIELD` |
| [Enrollment Plugins](/docs/capture-plugins/developer/enrollment-plugins/introduction) | Enrollment dashboard, add event and edit event pages | `CAPTURE_TRACKER_ENROLLMENT` |
| [Bulk Data Entry Plugins](/docs/capture-plugins/developer/bulk-data-entry-plugin/introduction) | Program overview / search page, launched from working lists | `CAPTURE_TRACKER_BULK_DATA_ENTRY` |

The Capture app does not read `pluginType`. Plugins are placed by the configuration in the data store (see [Configuring a Capture plugin](/docs/capture-plugins/developer/configure-a-capture-plugin)). The recommended values are a naming convention that describes what kind of plugin an app provides in `/api/apps` and on the App Hub.

:::tip
Want to learn more about what plugins are and how they work under the hood? [Read more about the core plugin technology](/docs/app-runtime/components/Plugin.md)
:::
