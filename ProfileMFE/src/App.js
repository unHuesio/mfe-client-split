import React from 'react';
import ReactDOM from "react-dom";
import Profile from './Profile';

export default function App({ emitter}){
    return (
        <div>
            <Profile emitter={emitter} />
        </div>
    )
}