---
version: "1.0.0"
timestamp: "2026-12-11T14:42:19Z"
psu_version: "2027.2.0"
---

# App Framework Protocol

<!-- Maintainers and agents: Whenever the internal Apps protocol reference changes,
open a companion pull request to update Apps/PROTOCOL.md in Devolutions/powershell-universal-gallery.
Keep the public copy identical to the internal reference, including its version and UTC timestamp. -->

A PowerShell Universal (PSU) app script returns descriptors for the pages and components a client renders. In a live app, the client sends user events to PowerShell handlers and receives UI updates over SignalR. You can build a client for the built-in `New-UD*` commands, a command set for the built-in client, or a framework that supplies both.

The front matter identifies the revision of this document (`version`), when it was updated (`timestamp`, UTC), and the PSU version it describes (`psu_version`). The client and server do not negotiate an app protocol version. Check compatibility with the PSU versions your framework targets.

## Bootstrap sequence

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as Server
    B->>S: GET /<app route> (index.html)
    S-->>B: framework index.html with app metadata
    B->>S: GET /api/internal/dashboard
    S-->>B: app descriptor, sessionId, pageId and settings
    B->>S: SignalR connect /dashboardhub?dashboardid&pageid&sessionid&timezone
    B->>S: GET /api/internal/component/element/{id}
    S-->>B: component descriptor JSON
    B->>S: hub.invoke("event", { eventId, eventName, eventData, location })
    S-->>B: hub message (setState, showToast, ...)
```

1. The browser loads the framework's [index.html](#html-placeholders). Its metadata identifies the app and whether it is a static export.
2. For a live app, `GET /api/internal/dashboard` returns the app hashtable, a new or existing `sessionId`, and a fresh `pageId` for this page load. For a static export, `GET /api/internal/dashboard.json` returns only `{ dashboard }`, with no session or page ID.
3. The client applies the `scripts`, `stylesheets`, `theme` and `defaultTheme` from the app hashtable, then renders the `pages` descriptors.
4. A live client opens the SignalR connection with the app, page and session IDs. A static client reads exported component JSON files and does not connect to SignalR.
5. In a live app, components with a server callback (`hasCallback`) load their content with `GET /api/internal/component/element/{id}`. The [event descriptor](#event-props) determines how to deliver user interactions.

## Framework packaging and discovery

A *framework* is a PowerShell module plus static assets.

| Item | Location | Notes |
|---|---|---|
| Client assets | `<ModuleBase>\wwwroot\` | Contains `index.html` and the bundled JavaScript. |
| Themes | `<ModuleBase>\themes\` | Optional. The named-theme HTTP endpoint serves core themes; it does not look up themes in the selected framework's folder. |
| Templates | `<ModuleBase>\templates\` | Optional app templates. |
| Page templates | `<ModuleBase>\templates\pages\` | Optional page templates. |
| Commands | The module itself | Emits the app hashtable and descriptors. |

To register a framework, install its module on the **server's `PSModulePath`** (for example, in the configuration repository's `Modules` directory). Put `index.html` in the module's `wwwroot` and add this tag to the `.psd1` manifest:

```powershell
PrivateData = @{ PSData = @{ Tags = @('PSUAppFramework') } }
```

Select the module by name, independently of the app's own `-Module` / `-Command` definition:

```powershell
New-PSUApp -Name Reports -BaseUrl /reports -Framework Contoso.UI -FilePath 'reports.ps1'
```

The create and properties dialogs offer the same choice. With only `UniversalDashboard` installed there is no picker on creation. Names and tags are case-insensitive; if multiple versions qualify, the highest version wins. No separate registration command or server restart is needed. A configured name that cannot be resolved is an error, not a request for the default.

Install the module on every node serving the app. At deployment, PSU selects the same module version for the app's commands and its `wwwroot` assets. The default framework, `UniversalDashboard`, requires no separate installation.

For compatibility, an app **without** a configured framework can still return `Framework = '<ModuleName>'` in its hashtable to select client assets after startup. This legacy mechanism doesn't import a command module. With neither selection, PSU uses the built-in framework. An explicit `-Framework` takes precedence over the script, including when set to `UniversalDashboard`.

## HTML placeholders

PSU replaces literal strings in the framework's `index.html`. Use the exact placeholders below, including the initial meta contents:

| Exact placeholder | Rewritten output |
|---|---|
| `<base href="/">` | The app route prefixed by `Kestrel:BasePath` when configured, with a trailing slash (for example, `/hosting-base/app-route/`). |
| `favicon.ico` | Replaced with the app's configured favicon value. |
| `<title>PowerShell Universal</title>` | When available, the HTML-encoded page title (or page name) and app title, formatted as `Page \| App` when both differ. |
| `<meta name="ud-dashboard" content="1">` | The numeric app ID. |
| `<meta name="baseurl" content="">` | The configured server base path (empty when unset). Use this prefix for API and hub requests. |
| `<meta name="x-psu-static" content="false">` | Remains `false` for live apps. Static exports replace it with `content="true"`. |

If the app is temporarily unavailable during startup, the server can respond with HTTP `503` and a `Retry-After` header.

## App hashtable

Render the `pages` returned in the bootstrap response: in maintenance mode, PSU can substitute a maintenance page for the pages declared by the script. The built-in `New-UDApp` command uses the following keys:

| Key | Purpose |
|---|---|
| `title` | App title; used by the server when constructing the browser document title. |
| `pages` | Array of page descriptors. |
| `theme` | Theme as JSON. |
| `defaultTheme` | Light or dark default. |
| `disableThemeToggle` | Hides the theme toggle. |
| `scripts`, `stylesheets` | URLs the client loads at startup. |
| `navigation`, `navigationLayout`, `loadNavigation` | Navigation descriptors and layout. |
| `headerContent` | Header descriptor. |
| `pageNotFound`, `notAuthorized` | Fallback page descriptors. |
| `translations` | Localization strings. |
| `hideUserName` | Hides the user name in the header. |
| `sessionTimeout` | Component descriptor rendered in the session-timeout modal; `New-UDApp` invokes the `-SessionTimeoutModal` scriptblock to produce it. This is not a duration. The server's idle-timeout setting is returned separately as `idleTimeout` in the live bootstrap response. |
| `menu` | User menu items. |
| `Framework` | Optional legacy client selection, ignored when the app has a configured framework. Not emitted by the built-in command. |

`New-UDDashboard` is an alias of `New-UDApp`.

An app that fails to start returns `{ "error": ... }`, and the client displays the error. The server returns the string `notrunning` when the app is stopped.

## HTTP API

These routes are used by app clients. Routes under `/api/internal/` are not part of PSU's public REST API and can change between PSU versions.

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/internal/dashboard` | Start a page. The response includes the app hashtable (`dashboard`), `sessionId`, `pageId`, `authType`, `roles`, `user`, `idleTimeout`, and `dashboardName`. |
| `GET` | `/api/internal/dashboard.json` | Static export: returns `{ dashboard }` only, without `sessionId` or `pageId`. The static client uses JSON component files and does not connect to SignalR. |
| `GET` | `/api/internal/dashboard/download/{dashboardId}/{id}` | Download a file registered by the app (`Start-UDDownload`). The `download` hub message points here. |
| `GET`, `POST` | `/api/internal/component/element/{id}` | Run the endpoint registered for a component and return the descriptor or response. |
| `POST` | `/api/internal/component/element/sessionState/{requestId}` | HTTP fallback used to return component state when the hub round trip is not possible. |
| `POST` | `/api/internal/component/upload` | File upload from upload components. |
| `POST` | `/api/internal/component/editor/image/{publishedFolder}` | Image upload from the rich text editor. |
| `GET` | `/api/internal/javascript/{asset}?dashboardId=` | Load the JavaScript for a plugin component (see [Plugin components](#plugin-components)). |
| `GET` | `/api/v1/dashboard/theme/{name}` | Load a named theme. |
| `GET` | `/api/internal/session/{sessionId}` | Session keep-alive and timeout probe. The client treats a failure as a timed-out session. |

For app-specific requests, supply `dashboardid` in the query string or in a `dashboardid` request header (the query value takes precedence). Requests to `/api/internal/component/element/{id}` also need the current page's SignalR connection ID in the `UDConnectionId` header and the session cookie established by the bootstrap request. Include credentials on these requests to the PSU server.

The management API (`/api/v1/dashboard`) is not part of the client protocol, with the exception of the theme route above and the terminal route `/api/v1/dashboard/{id}/terminal/{sessionId}/{pageId}`.

## SignalR hub

### Connection

- Hub URL: `/dashboardhub?dashboardid=<id>&pageid=<pageId>&sessionid=<sessionId>&timezone=<IANA zone>`.
- SignalR method names are case-insensitive.
- Every server → client message carries **zero or one string argument**. For most messages the string is JSON that the client parses. A few messages carry a bare string (an element ID).

### Client → server methods

| Method | Arguments | Behavior |
|---|---|---|
| `event` | Object with `id`, `type`, `eventId`, `eventName`, `eventData`, `location` | Dispatches the registered event without waiting for the PowerShell handler to finish. `eventData` is a string. |
| `clientEvent` | `eventId, eventName, eventData, location` | Positional alternative to `event`. |
| `getState` | `requestId, state` | Replies to a pending state request or read-host prompt. |
| `writeLog` | Object with `level`, `message`, `resource` | Writes a client log entry to the server log. |

### Server → client messages

Entries marked *Returns* require a SignalR client result: the handler must return a value to the server, not just update the UI.

| Message | Payload | Effect |
|---|---|---|
| `setState` | JSON `{ componentId, state }` | Merge `state` into the component's props. |
| `addElement` | JSON `{ componentId, elements }` | Append child descriptors to a component. |
| `removeElement` | JSON `{ componentId, parentId }` | Hide the component. |
| `clearElement` | string `componentId` | Remove all children of a component. |
| `syncElement` | string `componentId` | Re-run the component's endpoint and re-render. |
| `testForm` | string `componentId` | Request validation of the form. |
| `requestState` | JSON `{ componentId, requestId }` | *Returns* the component's current state as JSON. |
| `invoke` | JSON `{ id, ... }` | Forward an arbitrary command to a component. |
| `invokeMethod` | JSON `{ id, ... }` | Forward a method call to a component. |
| `select` | JSON `{ id, scrollToElement }` | Focus (and optionally scroll to) a DOM element. |
| `showToast` | JSON toast model | Show a toast. |
| `showSnackbar` | JSON `{ message, ... }` | Show a snackbar. |
| `hideSnackbar` | string `id` (optional) | Close one snackbar or all. |
| `showError` | JSON toast model | Show an error toast. |
| `hideToast` | string `id` or `all` | Close a toast or all. |
| `showModal` | JSON modal props | Open a modal. |
| `closeModal` | string `"true"` or `"false"` | Close all modals for `"true"`; otherwise close only the top modal. |
| `readHost` | JSON prompt model | Show the read-host dialog. Replies through hub `getState`. |
| `progress` | JSON `{ completed, ... }` | Show or hide the progress dialog. |
| `setTheme` | JSON `{ name \| theme, variant }` | Switch theme for this app. |
| `resetTheme` | none | Restore the app's theme. |
| `getTheme` | none | *Returns* the current theme variant (`light` or `dark`). Used by `Get-UDTheme -Current`. |
| `getCurrentTheme` | none | *Returns* the current MUI theme as JSON. Used by `Get-UDTheme -Definition`. |
| `getLocalStorage` | JSON `{ name }` | *Returns* the value of the app-scoped local storage key. |
| `setLocalStorage` | JSON `{ name, value }` | Set the app-scoped local storage key. *Returns* an empty string. |
| `invokejavascript` | JavaScript string | Run app-provided JavaScript in the client. |
| `invokejavascriptreturn` | JavaScript string | Run app-provided JavaScript and *return* the JSON-serialized result. |
| `clipboard` | JSON `{ data, toastOnSuccess, toastOnError }` | Copy to the clipboard. |
| `download` | JSON `{ id, fileName }` | Trigger a browser download of `/api/internal/dashboard/download/{appId}/{id}`. |
| `redirect` | JSON `{ url, native, openInNewWindow }` | Navigate. Relative URLs use the client router unless `native` is set. |
| `refresh` | none | Reload the page. |
| `write` | string | Deliver text output; the built-in client does not display it. |
| `log` | string | Write to the browser console when console logging is enabled for the app. |
| `reload`, `start`, `stop` | none | App lifecycle notifications. Do not assume a broadcast is limited to the current app. |

`Get-UDElement` waits up to five seconds for a `requestState` result. If the result is the string `"null"`, it looks for a reply with the same `requestId` sent via hub `getState` or HTTP `sessionState`.

## Component descriptors

A descriptor is a JSON object:

```json
{
  "type": "mu-button",
  "id": "btn1",
  "isPlugin": true,
  "assetId": "<asset id>",
  "text": "Click me",
  "onClick": { "websocket": true, "endpoint": true, "name": "btn1", "contentType": null }
}
```

- `type` selects the registered client component.
- `id` is the stable identifier used by `setState`, `syncElement` and the other targeted messages, and by `Get-UDElement`.
- `children` and similar props hold nested descriptors, strings or arrays of either.
- Any other property is passed to the component as a prop.

### Event props

A PowerShell `[Endpoint]` value (for example `-OnClick { ... }`) is registered by the command and serialized into the descriptor as:

| Field | Meaning |
|---|---|
| `endpoint` | Always `true`. Marks the property as an event. |
| `name` | The endpoint ID. The built-in client maps it to the hub payload's `eventId` (and `eventName`), or uses it in the HTTP URL. |
| `websocket` | `true` → deliver through hub `event`. `false` → deliver through HTTP `POST /api/internal/component/element/{name}`. |
| `contentType` | Content type for the HTTP path. |
| `javaScript` | When present, the client runs this script locally instead of calling the server. |

Dispatch in this order: if `javaScript` is present, run the app-provided script locally with `data`. Otherwise, if `websocket` is true, invoke the hub's `event` method. For an HTTP event, POST `data` to the endpoint URL, honoring any supplied `Accept` and `Content-Type` values and query string.

### Plugin components

A descriptor with `isPlugin: true` and an `assetId` refers to a separately loaded component. If its `type` is not registered, load `/api/internal/javascript/{assetId}?dashboardId=<id>`, following redirects. The script must register the descriptor's `type` with `UniversalDashboard.register(type, component)` (or `registerComponent` from the `universal-dashboard` package) before the client can render it.

## PowerShell event handlers

### Variables available in handler runspaces

| Variable | Meaning |
|---|---|
| `$DashboardHub` | Sends messages to the browser. Use `SendWebSocketMessageWithResult` when the command needs the client handler's string result. |
| `$ConnectionId` | SignalR connection of the page that raised the event. |
| `$Roles` | Roles of the current user. |
| `$SessionId`, `$PageId` | Session and page IDs. Used by the `Session:` and `Page:` drives. |
| `$EventData` | The hub event payload as a string. Boolean-like values arrive as `"True"` or `"False"` strings, not PowerShell Booleans. |
| `$TimeZone` | The client's time zone from the hub connection. |

### Example: updating one page

To implement a command like `Set-UDElement`, address the page that raised the event. An untargeted broadcast is not private to a user or app.

```powershell
$data = @{ componentId = $Id; state = $Properties }
$DashboardHub.SendWebSocketMessage($ConnectionId, "setState", $data)
```

The client receives `setState` with a JSON string, finds the component by `componentId`, and merges `state` into its current properties.

## Reconnect and recovery

Do not assume messages sent while disconnected will be replayed. If a live client cannot restore its hub connection, reload the page to bootstrap a fresh `pageId` and connection.

## What a custom implementation must provide

**A custom client** must:

1. Ship an `index.html` with the required [HTML placeholders](#html-placeholders).
2. For live apps, call `GET /api/internal/dashboard` and consume the response. For static exports, load `GET /api/internal/dashboard.json` and the exported component JSON files; there are no `sessionId` or `pageId` values.
3. For live apps, open the hub with the documented query string and handle the messages used by the app's commands. Static clients do not connect to SignalR.
4. Implement the `requestState`, `getTheme`, `getCurrentTheme`, `getLocalStorage`, `setLocalStorage` and `invokejavascriptreturn` replies if commands that depend on them (`Get-UDElement`, `Get-UDTheme`, `Get-UDLocalStorage`, `Invoke-UDJavaScript`) must work.
5. Send hub `event` calls with `eventId` taken from the endpoint prop's `name` field; descriptors do not have a separate `eventId` field.
6. Poll `/api/internal/session/{sessionId}` if it wants the server's session-timeout behavior.

**A custom command set** must:

1. Be a module on the server's `PSModulePath`, with `wwwroot\index.html` in the module base.
2. Tag its manifest `PSUAppFramework` and return an app hashtable.
3. Register event handlers with `[Endpoint]` and serialize them as descriptors the paired client understands.
4. Talk to the browser only through `$DashboardHub`.
