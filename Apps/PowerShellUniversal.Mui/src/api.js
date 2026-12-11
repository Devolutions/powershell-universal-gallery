import { apiPath, dashboardId, timezone } from './config.js';
import { createStore } from './store.js';

let connectionId = '';
let disabled = false;

// Pages read this to show the not-running or not-authorized page instead of their content.
export const appStatus = createStore(null);

export function setConnectionId(id) {
    connectionId = id ?? '';
}

export function getConnectionId() {
    return connectionId;
}

// Stops all requests once the session has timed out or the page has gone idle.
export function disableRequests() {
    disabled = true;
}

function headers(extra) {
    return {
        UDConnectionId: connectionId,
        dashboardid: dashboardId,
        'x-timezone': timezone,
        ...extra,
    };
}

export function parseBody(text) {
    if (text === undefined || text === null || text === '') {
        return null;
    }

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

const never = () => new Promise(() => {});

export function loginUrl() {
    return `${apiPath}/login?returnurl=${encodeURIComponent(window.location.pathname + window.location.search)}`;
}

async function handleResponse(response) {
    if (response.headers.has('UDAUTH')) {
        window.location.href = response.headers.get('location');
        return never();
    }

    if (response.status === 401) {
        window.location.href = loginUrl();
        return never();
    }

    if (response.status === 403) {
        appStatus.set('notAuthorized');
        throw new Error('You are not authorized to view this content.');
    }

    if (!response.ok) {
        throw new Error(response.statusText || `Request failed with status ${response.status}.`);
    }

    const body = parseBody(await response.text());
    if (body === 'notrunning') {
        appStatus.set('notRunning');
        throw new Error('The app is not running.');
    }

    return body;
}

export async function fetchGet(url) {
    if (disabled) {
        return never();
    }

    const response = await fetch(apiPath + url, {
        credentials: 'include',
        headers: headers({ windowLocation: window.location.href }),
    });

    return handleResponse(response);
}

export async function fetchSend(method, url, data) {
    if (disabled) {
        return never();
    }

    const response = await fetch(apiPath + url, {
        method,
        credentials: 'include',
        headers: headers({
            Accept: 'application/json, text/plain, */*',
            'Content-Type': 'application/json',
        }),
        body: data === undefined ? undefined : JSON.stringify(data),
    });

    return handleResponse(response);
}

// Returns false once the server no longer knows the session. Network errors count as alive so a brief outage does not end it.
export async function checkSession(sessionId) {
    if (disabled) {
        return true;
    }

    try {
        const response = await fetch(`${apiPath}/api/internal/session/${encodeURIComponent(sessionId)}`, {
            credentials: 'include',
            headers: headers(),
        });

        return response.ok && !response.redirected && !response.headers.has('UDAUTH');
    } catch {
        return true;
    }
}

let errorReporter = (message) => console.error(message);

export function setErrorReporter(reporter) {
    errorReporter = reporter;
}

export function reportError(error) {
    errorReporter(error?.message ?? String(error));
}

export function isErrorResult(result) {
    const item = Array.isArray(result) && result.length === 1 ? result[0] : result;
    return item !== null && typeof item === 'object' && item.type === 'error' && Array.isArray(item.errorRecords);
}

export function getErrorMessage(result) {
    const item = Array.isArray(result) ? result[0] : result;
    return item.errorRecords.map((record) => record.message || record.location).filter(Boolean).join('\n');
}

// The server already shows handler errors through showToast unless the app sets DisableErrorToast, so an error
// result is only logged; reporting it again would duplicate the toast or override that setting.
export function logErrorResult(result) {
    const message = getErrorMessage(result);
    if (message) {
        console.error(message);
    }
}

// Runs the server event handler registered under name. Returns its output, or null.
export async function postEvent(name, data) {
    try {
        const result = await fetchSend('POST', `/api/internal/component/element/${encodeURIComponent(name)}`, data === undefined ? null : data);
        if (isErrorResult(result)) {
            logErrorResult(result);
            return null;
        }

        return result;
    } catch (error) {
        errorReporter(error.message);
        return null;
    }
}

export function fetchElement(id, query) {
    const search = query ? `?${query}` : '';
    return fetchGet(`/api/internal/component/element/${encodeURIComponent(id)}${search}`);
}

export function downloadUrl(id) {
    return `${apiPath}/api/internal/dashboard/download/${dashboardId}/${encodeURIComponent(id)}`;
}

const chunkSize = 5 * 1024 * 1024;

function sendChunk(file, start, end, fileId, onProgress) {
    return new Promise((resolve, reject) => {
        const request = new XMLHttpRequest();
        request.open('POST', `${apiPath}/api/internal/component/upload`, true);
        request.withCredentials = true;
        request.setRequestHeader('dashboardid', dashboardId);
        request.setRequestHeader('UDConnectionId', connectionId);
        request.setRequestHeader('Content-Range', `bytes ${start}-${end - 1}/${file.size}`);
        if (fileId) {
            request.setRequestHeader('fileid', fileId);
        }

        request.upload.onprogress = (event) => onProgress(event.loaded);
        request.onload = () => {
            if (request.status >= 200 && request.status < 300) {
                const body = parseBody(request.responseText);
                resolve(Array.isArray(body) ? body[0] : body);
            } else {
                reject(new Error(request.statusText || `Upload failed with status ${request.status}.`));
            }
        };
        request.onerror = () => reject(new Error('The upload failed.'));

        const data = new FormData();
        data.append('file', file.slice(start, end), file.name);
        request.send(data);
    });
}

// Uploads files in 5 MB chunks and returns the file:<id> value of each file.
export async function uploadFiles(files, onProgress) {
    const totalBytes = files.reduce((total, file) => total + file.size, 0);
    let uploadedBytes = 0;
    const values = [];

    for (let fileIndex = 0; fileIndex < files.length; fileIndex++) {
        const file = files[fileIndex];
        let fileId;
        let start = 0;

        do {
            const end = Math.min(start + chunkSize, file.size);
            const chunkStart = start;
            fileId = await sendChunk(file, start, end, fileId, (loaded) => {
                const fileBytes = chunkStart + loaded;
                const bytesUploaded = uploadedBytes + fileBytes;
                onProgress?.({
                    fileName: file.name,
                    fileIndex,
                    fileCount: files.length,
                    fileProgress: file.size ? Math.min(100, Math.round((fileBytes / file.size) * 100)) : 100,
                    totalProgress: totalBytes ? Math.min(100, Math.round((bytesUploaded / totalBytes) * 100)) : 100,
                    bytesUploaded,
                    uploadedFileSize: fileBytes,
                    fileSize: file.size,
                    totalBytes,
                });
            });
            start = end;
        } while (start < file.size);

        uploadedBytes += file.size;
        values.push(`file:${fileId}`);
    }

    return values;
}
