import React, { useEffect } from 'react';
import ReactDOM from "react-dom";

export default function Profile({ emitter }){
    useEffect(() => {
        setTimeout(() => {
            if(emitter) {
                emitter.emit('profileLoaded', { timestamp: Date.now(), name: 'John Doe' });
            }
        }, 2000);
    }, [])

    return (
        <div>
            <h1>Profile Component</h1>
            <div>React v{React.version}</div>
        </div>
    )
}