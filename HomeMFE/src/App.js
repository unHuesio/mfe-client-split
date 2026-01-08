import React, { useCallback, useEffect, useState } from 'react';
import ReactDOM from "react-dom";
import { getInstance } from '@module-federation/runtime-tools';

// Get instance once at module level
const mfInstance = getInstance()

const System = ({ request, emitter }) => {
	if (!request) {
		return <h2>No system specified</h2>;
	}

	const MFE = React.lazy(() => 
		mfInstance.loadRemote(request)
		.then((component) => ({ default: component.default || component }))
		.catch((error) => {
			console.error("Failed to load remote module", error);
			throw error;
		})
	)

	return (
		<React.Suspense fallback={<div>Loading MFE...</div>}>
			<MFE 
				emitter={emitter}
			/>
		</React.Suspense>
	)
}

export default function App({ emitter }){
	console.log('--- emitter in App ---', emitter);
	const [mfeRequests, setMfeRequests] = useState([]);
	const [error, setError] = useState(null);
	const [isLoading, setIsLoading] = useState(true);

	const loadMfes = useCallback(async () => {
		try {
			const response = await fetch("http://localhost:8080/frontend-discovery.json");
      		const data = await response.json();

			console.log("Fetched discovery data:", data);
			const userMfes = [
				data.microFrontEnds.ProfileMFE[0],
				data.microFrontEnds.UserMFE[0],
			];

			console.log("Registering MFEs:", userMfes);

			await mfInstance.registerRemotes(
				userMfes.map((mfe) => ({
				name: mfe.extras.name,
				alias: mfe.extras.alias,
				entry: mfe.url,
				}))
			);

			const requests = userMfes.map(
				(mfe) => `${mfe.extras.alias}/${mfe.extras.exposed}`
			);
			setMfeRequests(requests);
			setIsLoading(false);
			console.log(requests)
		} catch (err) {
			console.error("Error loading MFEs:", err);
			setError(err);
			setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		loadMfes();
	}, [loadMfes]);

	if (error) {
		return <div>Error loading MFEs: {error.message}</div>;
	}

	if (isLoading) {
		return <div>Loading MFEs...</div>;
	}

	return (
		<div>
			<h1>Hello, React!</h1>
			<div>React v{React.version}</div>
			{mfeRequests.map((request) => (
			<System key={request} request={request} emitter={emitter} />
			))}
		</div>
	)
}