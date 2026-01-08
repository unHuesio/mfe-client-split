import React from 'react';
import ReactDOM from "react-dom";
import User from './User';

export default function App({ emitter}){
    return (
        <div>
            <User emitter={emitter} />
        </div>
    )
}