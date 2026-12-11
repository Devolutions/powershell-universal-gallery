// Components rendered on the page register here by id so that server messages can reach them.
const handlers = new Map();

export function register(id, handler) {
    if (!id) {
        return () => {};
    }

    let set = handlers.get(id);
    if (!set) {
        set = new Set();
        handlers.set(id, set);
    }

    set.add(handler);
    return () => {
        set.delete(handler);
        if (set.size === 0 && handlers.get(id) === set) {
            handlers.delete(id);
        }
    };
}

export function has(id) {
    return handlers.has(id);
}

// Delivers a message to every component registered under id. Returns the first defined result.
export function dispatch(id, type, data) {
    const set = handlers.get(id);
    if (!set) {
        return undefined;
    }

    let result;
    for (const handler of [...set]) {
        const value = handler(type, data);
        if (result === undefined && value !== undefined) {
            result = value;
        }
    }

    return result;
}
