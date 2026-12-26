import React from 'react';

export function useBoolean(initialValue = false) {
    const [boolean, setBoolean] = React.useState(initialValue);
    const on = React.useCallback(() => setBoolean(true), []);
    const off = React.useCallback(() => setBoolean(false), []);
    const swap = React.useCallback(() => setBoolean((current) => !current), []);
    return { boolean, swap, on, off };
}
