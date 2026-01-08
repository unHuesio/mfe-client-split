import React, { useRef } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const AppWrapper = (props) => {
    const rootRef = useRef(null);
    const containerRef = (node) => {
        if (node) {
            if(!rootRef.current) {
                rootRef.current = ReactDOM.createRoot(node);
            }
            rootRef.current.render(<App {...props} />, node);
        }else{
            if(rootRef.current) {
                rootRef.current.unmount();
                rootRef.current = null;
            }
        }
    };

    return React.createElement('div', { ref: containerRef });
};

export default AppWrapper;