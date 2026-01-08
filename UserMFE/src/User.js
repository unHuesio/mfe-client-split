import React, { useEffect, useState } from 'react';
import ReactDOM from "react-dom";

export default function User({ emitter}){
    const [profileData, setProfileData] = useState(null);

    useEffect(() => {
       emitter.on('profileLoaded', handleProfileLoaded);
       return () => {
           emitter.off('profileLoaded', handleProfileLoaded);
       }
    }, [emitter, handleProfileLoaded]);

    const handleProfileLoaded = (data) => {
        console.log('User component received profileLoaded event:', data);
        setProfileData(data);
    }
    
    return (
        <div>
            <h1>User Component</h1>
            <div>React v{React.version}</div>
            <h3>Hello {profileData?.name || 'User'}</h3>
        </div>
    )
}