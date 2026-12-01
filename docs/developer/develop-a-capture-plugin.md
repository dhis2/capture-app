---
sidebar_label: Developing a plugin
title: Developing a Capture plugin
description: Learn how to develop a plugin for the DHIS2 Capture app.
id: develop-a-capture-plugin
---

Developing a capture plugin is almost the same as developing a regular DHIS2 custom app. However, there are some differences in how you structure your plugin and how you configure it to work with the DHIS2 Capture app. These are outlined in the few steps below.

<iframe width="560" height="315" src="https://www.youtube-nocookie.com/embed/CkB0aHAuUU8?si=VByG77XN3vnPjdaN" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

## Step 1: Create a new DHIS2 custom app

To create a new DHIS2 custom app, you can use the [create-app command](/docs/cli/create-app).

This will prompt you with a series of questions to help you set up your new app, and once completed, it will create all the necessary files and packages for you.

:::tip Plugin template
`create-app` has a plugin template that sets up steps 1 and 2 for you, including TypeScript types for the props Capture passes and a local harness that renders the plugin with mocked props:

```sh
pnpm create @dhis2/app my-plugin --template plugin --pluginType form-field
# or --pluginType enrollment / bulk-data-entry
```
:::

## Step 2: Add a plugin entrypoint

To make your custom app a Capture plugin, you need to add a plugin entrypoint inside the `d2.config.js` file, and set a `pluginType` describing the kind of plugin.

Here is an example of how you can add a plugin entrypoint:

```js
module.exports = {
    type: 'app',
    name: 'Form Field Plugin',
    
    entryPoints: {
        app: './src/App.tsx',
        // highlight-start
        plugin: './src/Plugin.tsx',
        // highlight-end
    },
    // highlight-next-line
    pluginType: 'CAPTURE_FORM_FIELD',
};
```

Use `CAPTURE_FORM_FIELD`, `CAPTURE_TRACKER_ENROLLMENT` or `CAPTURE_TRACKER_BULK_DATA_ENTRY`. The Capture app does not read this value; it is a convention that describes the plugin in `/api/apps` and on the App Hub. The value must only contain `A-Z`, `0-9`, `-` and `_`.

## Step 3: Develop your plugin

Develop your plugin using React components. This is the same as developing a regular DHIS2 custom app.

Your plugin entrypoint's default export receives the props that Capture passes. These are different for each plugin type, see the developer details for [form field](/docs/capture-plugins/developer/form-field-plugins/developer-details), [enrollment](/docs/capture-plugins/developer/enrollment-plugins/developer-details) and [bulk data entry](/docs/capture-plugins/developer/bulk-data-entry-plugin/developer-details) plugins. No package exports these types, so copy them into your project.

## Step 4: Build and deploy your plugin

After you have developed your plugin, you need to build and deploy it to your DHIS2 instance.

To build your plugin, you can use the provided build script from `d2-app-scripts`.

Run `yarn build` or (`d2-app-scripts build`) to build a production version of your plugin.

After building your plugin, you can deploy it to your DHIS2 instance.
You can do this by uploading the ZIP file to the _App management_ app in your DHIS2 instance, or publishing it to the App Hub.

See [Configuring a Capture plugin](configure-a-capture-plugin) for more information on how to configure your plugin in the DHIS2 Capture app.
